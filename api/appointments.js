const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
let cachedClient = null;

async function connectToDatabase() {
  if (cachedClient) return cachedClient;
  const client = new MongoClient(uri);
  await client.connect();
  cachedClient = client;
  return client;
}

module.exports = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const collection = client.db('clinic_db').collection('appointments');

    if (req.method === 'GET') {
      const appointments = await collection
        .find({})
        .sort({ appointment_date: 1 })
        .toArray();
      return res.status(200).json(appointments);
    }

    if (req.method === 'POST') {
      const { patient_name, doctor_name, appointment_date, time_slot } = req.body;
      const result = await collection.insertOne({
        patient_name,
        doctor_name,
        appointment_date,
        time_slot,
        created_at: new Date()
      });
      return res.status(201).json({ message: 'Appointment booked!', id: result.insertedId });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};