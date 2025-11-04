const OpenAI = require("openai");
const fs = require("fs");

const client = new OpenAI({
  apiKey: "sk-IAcH78xWAn6BDxn5TuOAyswdc9hNp7knmsgSY1RnFK6ruyy8",
  baseURL: "https://api.moonshot.cn/v1",
});

async function sendFileToAI(filename, fields) {
  // xlnet.pdf 是一个示例文件, 我们支持 pdf, doc 以及图片等格式, 对于图片和 pdf 文件，提供 ocr 相关能力
  let file_object = await client.files.create({
    // file: fs.createReadStream("xlnet.pdf"),
    file: fs.createReadStream(filename),
    purpose: "file-extract",
  });
  // 获取结果
  // file_content = client.files.retrieve_content(file_id=file_object.id)
  // 注意，之前 retrieve_content api 在最新版本标记了 warning, 可以用下面这行代替
  // 如果是旧版本，可以用 retrieve_content
  let file_content = await (await client.files.content(file_object.id)).text();

  let Prompt_word = `请结合我给你的文件中简历的内容，填写${fields}中各个字段的信息，并用json格式的形式返回给我， 注意简历中没有的信息，只需要把字段赋值为空字符串即可，不要乱填`;

  // 把它放进请求中
  let messages = [
    {
      role: "system",
      content:
        "你是 Kimi，由 Moonshot AI 提供的人工智能助手，你更擅长中文和英文的对话。你会为用户提供安全，有帮助，准确的回答。同时，你会拒绝一切涉及恐怖主义，种族歧视，黄色暴力等问题的回答。Moonshot AI 为专有名词，不可翻译成其他语言。",
    },
    {
      role: "system",
      content: file_content,
    },
    { role: "user", content: Prompt_word },
  ];

  const completion = await client.chat.completions.create({
    model: "kimi-k2-turbo-preview",
    messages: messages,
    temperature: 0.6,
  });
  console.log(completion.choices[0].message.content);
  return completion.choices[0].message.content;
}

module.exports = { sendFileToAI };
