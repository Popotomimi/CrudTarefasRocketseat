const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse");
const http = require("http");

const CSV_FILE = "./tasks.csv"; // Arquivo CSV a ser importado
const SERVER_HOST = "localhost";
const SERVER_PORT = 3000;

// Função para fazer requisição POST
function createTask(title, description) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ title, description });

    const options = {
      hostname: SERVER_HOST,
      port: SERVER_PORT,
      path: "/tasks",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData),
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        if (res.statusCode === 201) {
          resolve(JSON.parse(data));
        } else {
          reject(
            new Error(`Failed to create task: ${res.statusCode} - ${data}`),
          );
        }
      });
    });

    req.on("error", (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
}

// Função principal para importar CSV
async function importCSV() {
  const records = [];
  const parser = fs.createReadStream(CSV_FILE).pipe(
    parse({
      skip_empty_lines: true,
      from_line: 2, // Pular a primeira linha (cabeçalho)
    }),
  );

  for await (const record of parser) {
    const [title, description] = record;
    if (title && description) {
      try {
        const task = await createTask(title.trim(), description.trim());
        console.log(`Task created: ${task.title}`);
        records.push(task);
      } catch (error) {
        console.error(`Error creating task "${title}":`, error.message);
      }
    }
  }

  console.log(`Import completed. ${records.length} tasks imported.`);
}

// Executar a importação
importCSV().catch(console.error);
