const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// Serve static files (CSS, JS, etc.) from the current directory
app.use(express.static(path.join(__dirname)));


// app.use(express.static(path.join(__dirname, 'public')));

// Example: Accessing public/index.html at http://localhost:3000
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
// Middleware to serve static files (HTML, JS, etc.)
app.use(express.static('public'));

// Middleware to parse POST request body
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());



// API route to handle the query request
app.post('/execute-query', async (req, res) => {
  const {query} = req.body;

  console.log(query);


  const virtuosoEndpoint = 'http://bike-csecu.com:8890/sparql/';
  const payload = {
    query: query // Assuming you already have the query variable
  };
  const response = await fetch(virtuosoEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json',  // This forces Virtuoso to return JSON
    },
   
   body: `query=${encodeURIComponent(query)}`
  });
  
  const text = await response.text();  // Get response as text first
  
  if (response.ok) {
    try {
      const data = JSON.parse(text);  // Try parsing as JSON
      res.json(data);  // Return the result to the frontend
    } catch (error) {
      console.error('Failed to parse response as JSON:', error);
      res.status(500).json({ error: 'Error parsing response', details: text });
    }
  } else {
    console.error('Error response:', text);
    res.status(response.status).json({ error: 'Error executing query', details: text });
  }
  
  
})


// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
