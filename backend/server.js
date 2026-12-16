
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const User = require("./models/User");
const Application = require("./models/Application");
const Job = require("./models/Job");
const Notification = require("./models/Notification");

const app = express();
const PORT = 5000;

// ================= MIDDLEWARE =================

app.use(cors());
app.use(express.json());

// ================= RESUME UPLOAD =================

const uploadFolder = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

app.use("/uploads", express.static(uploadFolder));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");

    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(extension)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOC, and DOCX resumes are allowed"));
    }
  },
});

const handleResumeUpload = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message || "Resume upload failed",
      });
    }

    next();
  });
};

// ================= MONGODB CONNECTION =================

mongoose
  .connect("mongodb://127.0.0.1:27017/careerconnect")
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });

// ================= HOME ROUTE =================

app.get("/", (req, res) => {
  res.json({
    message: "CareerConnect Backend is Running!",
  });
});

// ================= REGISTER =================

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    console.log("REGISTER BODY ROLE:", role);

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Please fill in all required fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedRole = String(role || "Student")
      .trim()
      .toLowerCase();

    let savedRole;

    if (normalizedRole === "student") {
      savedRole = "Student";
    } else if (normalizedRole === "recruiter") {
      savedRole = "Recruiter";
    } else {
      return res.status(400).json({
        message: "Invalid account role. Choose Student or Recruiter.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: savedRole,
    });

    const savedUser = await newUser.save();

    console.log("SAVED USER ROLE:", savedUser.role);

    return res.status(201).json({
      message: "Registration successful.",
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      message: "Registration failed. Please try again.",
    });
  }
});

// ================= LOGIN =================

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Invalid email or password.",
      });
    }

    const normalizedRole = String(user.role || "Student")
      .trim()
      .toLowerCase();

    const loginRole =
      normalizedRole === "recruiter" ? "Recruiter" : "Student";

    return res.json({
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: loginRole,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed.",
    });
  }
});

// ================= SUBMIT APPLICATION =================

app.post(
  "/api/applications",
  handleResumeUpload,
  async (req, res) => {
    try {
      const { name, email, jobTitle, company, location } = req.body;

      if (
        !name?.trim() ||
        !email?.trim() ||
        !jobTitle?.trim() ||
        !company?.trim() ||
        !location?.trim()
      ) {
        if (req.file) {
          fs.unlink(req.file.path, () => {});
        }

        return res.status(400).json({
          message: "Required application details are missing.",
        });
      }

      const newApplication = new Application({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        jobTitle: jobTitle.trim(),
        company: company.trim(),
        location: location.trim(),
        resumeName: req.file
          ? req.file.originalname
          : "No resume uploaded",
        resumePath: req.file ? req.file.filename : "",
        status: "Applied",
      });

      await newApplication.save();

      // Notify the recruiter who posted this job.
      try {
        const matchingJob = await Job.findOne({
          title: jobTitle.trim(),
          company: company.trim(),
        });

        if (matchingJob?.postedBy) {
          await Notification.create({
            recruiterEmail: matchingJob.postedBy
              .trim()
              .toLowerCase(),
            message: `${name.trim()} has applied for ${jobTitle} at ${company}.`,
            type: "New Application",
          });
        }
      } catch (notificationError) {
        console.error(
          "Recruiter notification creation error:",
          notificationError
        );
      }

      return res.status(201).json({
        message: "Application submitted successfully.",
        application: newApplication,
      });
    } catch (error) {
      console.error("Application error:", error);

      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }

      return res.status(500).json({
        message: "Application submission failed.",
      });
    }
  }
);

// ================= GET STUDENT APPLICATIONS =================

app.get("/api/applications", async (req, res) => {
  try {
    const email = req.query.email;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    const applications = await Application.find({
      email: email.trim().toLowerCase(),
    }).sort({ appliedAt: -1 });

    return res.json(applications);
  } catch (error) {
    console.error("Fetch applications error:", error);

    return res.status(500).json({
      message: "Failed to fetch applications.",
    });
  }
});

// ================= GET RECRUITER APPLICATIONS =================

app.get("/api/recruiter/applications", async (req, res) => {
  try {
    const applications = await Application.find().sort({
      appliedAt: -1,
    });

    return res.json(applications);
  } catch (error) {
    console.error("Fetch recruiter applications error:", error);

    return res.status(500).json({
      message: "Failed to fetch applications.",
    });
  }
});

// ================= UPDATE APPLICATION STATUS =================

app.patch(
  "/api/recruiter/applications/:id/status",
  async (req, res) => {
    try {
      const { id } = req.params;

      const {
        status,
        interviewDate,
        interviewTime,
        interviewMode,
        interviewNotes,
      } = req.body;

      const allowedStatuses = [
        "Applied",
        "Shortlisted",
        "Interview Scheduled",
        "Rejected",
      ];

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid application ID.",
        });
      }

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid application status.",
        });
      }

      const updateData = { status };

      if (status === "Interview Scheduled") {
        if (!interviewDate || !interviewTime) {
          return res.status(400).json({
            message: "Please select both interview date and time.",
          });
        }

        if (!["Online", "In-person"].includes(interviewMode)) {
          return res.status(400).json({
            message: "Please select a valid interview mode.",
          });
        }

        const interviewDateTime = new Date(
          `${interviewDate}T${interviewTime}:00`
        );

        if (
          Number.isNaN(interviewDateTime.getTime()) ||
          interviewDateTime <= new Date()
        ) {
          return res.status(400).json({
            message: "Please select a valid future interview date and time.",
          });
        }

        updateData.interviewDate = interviewDate;
        updateData.interviewTime = interviewTime;
        updateData.interviewMode = interviewMode;
        updateData.interviewNotes =
          typeof interviewNotes === "string"
            ? interviewNotes.trim()
            : "";
      }

      const application = await Application.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true, runValidators: true }
      );

      if (!application) {
        return res.status(404).json({
          message: "Application not found.",
        });
      }

      // Notify the student when the application status changes.
      if (
        ["Shortlisted", "Interview Scheduled", "Rejected"].includes(status)
      ) {
        let message = "";

        if (status === "Shortlisted") {
          message = `Congratulations! Your application for ${application.jobTitle} at ${application.company} has been shortlisted.`;
        } else if (status === "Interview Scheduled") {
          message = `Your interview for ${application.jobTitle} at ${application.company} is scheduled for ${application.interviewDate} at ${application.interviewTime}. Mode: ${application.interviewMode}.`;

          if (application.interviewNotes) {
            message += ` Notes: ${application.interviewNotes}`;
          }
        } else {
          message = `Your application for ${application.jobTitle} at ${application.company} has been rejected.`;
        }

        try {
          await Notification.create({
            studentEmail: application.email,
            message,
            type: status,
          });
        } catch (notificationError) {
          console.error(
            "Notification creation error:",
            notificationError
          );
        }
      }

      return res.status(200).json({
        message:
          status === "Interview Scheduled"
            ? "Interview scheduled successfully!"
            : "Application status updated successfully!",
        application,
      });
    } catch (error) {
      console.error("Update application status error:", error);

      return res.status(500).json({
        message: error.message || "Failed to update application status.",
      });
    }
  }
);

// ================= GET STUDENT NOTIFICATIONS =================

app.get("/api/notifications", async (req, res) => {
  try {
    const email = req.query.email;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    const notifications = await Notification.find({
      studentEmail: email.trim().toLowerCase(),
    }).sort({ createdAt: -1 });

    return res.json(notifications);
  } catch (error) {
    console.error("Fetch notifications error:", error);

    return res.status(500).json({
      message: "Failed to fetch notifications.",
    });
  }
});

// ================= GET STUDENT UNREAD COUNT =================

app.get("/api/notifications/unread-count", async (req, res) => {
  try {
    const email = req.query.email;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    const unreadCount = await Notification.countDocuments({
      studentEmail: email.trim().toLowerCase(),
      isRead: false,
    });

    return res.json({ unreadCount });
  } catch (error) {
    console.error("Unread count error:", error);

    return res.status(500).json({
      message: "Failed to fetch unread count.",
    });
  }
});

// ================= MARK ONE STUDENT NOTIFICATION READ =================

app.patch("/api/notifications/:id/read", async (req, res) => {
  try {
    const { id } = req.params;
    const email = req.body.email || req.query.email;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        studentEmail: email.trim().toLowerCase(),
      },
      { $set: { isRead: true } },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    return res.json({
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      message: "Failed to update notification.",
    });
  }
});

// ================= MARK ALL STUDENT NOTIFICATIONS READ =================

app.patch("/api/notifications/mark-all-read", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    await Notification.updateMany(
      {
        studentEmail: email.trim().toLowerCase(),
        isRead: false,
      },
      { $set: { isRead: true } }
    );

    return res.json({
      message: "All notifications marked as read.",
    });
  } catch (error) {
    console.error("Mark all notifications as read error:", error);

    return res.status(500).json({
      message: "Failed to mark notifications as read.",
    });
  }
});

// ================= GET RECRUITER NOTIFICATIONS =================

app.get("/api/recruiter/notifications", async (req, res) => {
  try {
    const email = req.query.email;

    if (!email) {
      return res.status(400).json({
        message: "Recruiter email is required.",
      });
    }

    const notifications = await Notification.find({
      recruiterEmail: email.trim().toLowerCase(),
    }).sort({ createdAt: -1 });

    return res.json(notifications);
  } catch (error) {
    console.error("Fetch recruiter notifications error:", error);

    return res.status(500).json({
      message: "Failed to fetch recruiter notifications.",
    });
  }
});

// ================= MARK RECRUITER NOTIFICATION READ =================

app.patch("/api/recruiter/notifications/:id/read", async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Recruiter email is required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        recruiterEmail: email.trim().toLowerCase(),
      },
      { $set: { isRead: true } },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    return res.json({
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    console.error("Mark recruiter notification as read error:", error);

    return res.status(500).json({
      message: "Failed to update notification.",
    });
  }
});

// ================= POST A JOB =================

app.post("/api/jobs", async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      type,
      description,
      postedBy,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof company !== "string" ||
      !company.trim() ||
      typeof location !== "string" ||
      !location.trim() ||
      typeof type !== "string" ||
      !type.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof postedBy !== "string" ||
      !postedBy.trim()
    ) {
      return res.status(400).json({
        message: "Please fill in all job details.",
      });
    }

    const newJob = new Job({
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      type: type.trim(),
      description: description.trim(),
      postedBy: postedBy.trim().toLowerCase(),
    });

    await newJob.save();

    return res.status(201).json({
      message: "Job posted successfully.",
      job: newJob,
    });
  } catch (error) {
    console.error("Job posting error:", error);

    return res.status(500).json({
      message: "Failed to post job.",
    });
  }
});

// ================= GET ALL JOBS =================

app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    return res.json(jobs);
  } catch (error) {
    console.error("Fetch jobs error:", error);

    return res.status(500).json({
      message: "Failed to fetch jobs.",
    });
  }
});

// ================= ERROR HANDLER =================

app.use((error, req, res, next) => {
  console.error("Server error:", error);

  if (res.headersSent) {
    return next(error);
  }

  return res.status(500).json({
    message: error.message || "An unexpected server error occurred.",
  });
});

// ================= START SERVER =================

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
