//importing the express web framework for tools to be able to listen for http req like GET(reading),POST(creating new),PUT(replacing) and DELETE 
const express = require('express');

//instantiating the express framwork in a variable called app
const app = express();

//defining the port number the server will be listening from when recieving req from the browser and the frontend
const PORT = process.env.PORT || 3000;

// Endpoint for our American Football Live Scoreboard
app.get('/api/games', (req, res) => {
  res.json({
    game: "Chiefs vs 49ers",
    quarter: "3rd",
    clock: "4:15",
    score: {
      home: 24,
      away: 17
    },
    situation: "2nd and 7 on OPP 35"
  });
});

app.listen(PORT, () => {
  console.log(`NFL scoreboard backend running on port ${PORT}`);
});