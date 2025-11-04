var express = require("express");
var router = express.Router();
const multer = require("multer");
const fs = require("fs");
const { sendFileToAI } = require("../utils/sendFileToAI");

const app = express();

// 定义 File 对象
if (typeof globalThis.File === "undefined") {
  const { File } = require("node:buffer");
  globalThis.File = File;
}

const uploadDir = "uploads";
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir); // 文件保存的目录
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname); // 使用原始文件名保存文件
  },
});

const upload = multer({ storage: storage });

app.post("/parse-resume", upload.single("resume"), (req, res) => {
  // 获取前端传来的需要填写的字段对象
  const fields = req.body.fields;
  if (!fields) {
    return res.status(400).json({ error: "Missing fields parameter" });
  }

  // 获取上传的简历文件
  const resumeFile = req.file;
  if (!resumeFile) {
    return res.status(400).json({ error: "No resume file uploaded" });
  }

  //将简历上传给AI进行解析 req.file.filename/req.file.originalname/req.file.path
  sendFileToAI(resumeFile.path, fields)
    .then((result) => {
      // 删除临时上传的文件
      // fs.unlink(resumeFile.path, (err) => {
      //   if (err) {
      //     console.error("Failed to delete uploaded file", err);
      //   }
      // });

      console.log(result);
      // 将解析结果返回给前端
      res.json(result);
    })
    .catch((error) => {
      console.error("Error calling AI service", error);
      res.status(500).json({ error: "Failed to parse resume" });
    });

  // 读取简历文件内容
  // fs.readFile(resumeFile.path, "utf8", (err, data) => {
  //   if (err) {
  //     return res.status(500).json({ error: "Failed to read resume file" });
  //   }

  // 调用AI服务解析简历内容
  //   axios
  //     .post(AI_SERVICE_URL, {
  //       resumeContent: data,
  //       fields: fields,
  //     })
  //     .then((response) => {
  // 假设AI服务返回的是一个对象，包含解析后的字段值
  //       const parsedFields = response.data;

  // 删除临时上传的文件
  //       fs.unlink(resumeFile.path, (err) => {
  //         if (err) {
  //           console.error("Failed to delete uploaded file", err);
  //         }
  //       });

  // 返回解析结果给前端
  //       res.json(parsedFields);
  //     })
  //     .catch((error) => {
  //       console.error("Error calling AI service", error);
  //       res.status(500).json({ error: "Failed to parse resume" });
  //     });
  // });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = router;
