const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// Serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Handle calculation
app.post("/calculate", (req, res) => {
  let { num1, num2, operation } = req.body;

  // Validate inputs
  num1 = parseFloat(num1);
  num2 = parseFloat(num2);

  if (isNaN(num1) || isNaN(num2)) {
    return res.send(`<h1 style="color:red; text-align:center;">❌ Invalid input. Please enter numbers only!</h1>
                     <p style="text-align:center;"><a href="/">Go back</a></p>`);
  }

  let result;
  switch (operation) {
    case "add":
      result = num1 + num2;
      break;
    case "subtract":
      result = num1 - num2;
      break;
    case "multiply":
      result = num1 * num2;
      break;
    case "divide":
      if (num2 === 0) {
        return res.send(`<h1 style="color:red; text-align:center;">❌ Division by zero is not allowed!</h1>
                         <p style="text-align:center;"><a href="/">Go back</a></p>`);
      }
      result = num1 / num2;
      break;
    default:
      result = "Unknown operation";
  }

  res.send(`<h1 style="text-align:center;">✅ Result: ${result}</h1>
            <p style="text-align:center;"><a href="/">Try Again</a></p>`);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
