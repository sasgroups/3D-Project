require('dotenv').config();
const express = require('express');
const cors = require('cors');
const racksRouter = require('./routes/racks');
const bagsRouter = require('./routes/bags');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/racks', racksRouter);
app.use('/api/bags', bagsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));