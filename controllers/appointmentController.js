import Appointment from '../models/Appointment.js';

// @desc    Book a new appointment
export const bookAppointment = async (req, res) => {
  try {
    const newAppointment = new Appointment({ 
      ...req.body, 
      user: req.user.id 
    });
    await newAppointment.save();

    res.status(201).json({
      message: "Success",
      userName: req.user.name, // Middleware se naam aa raha hai
      data: newAppointment
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @desc    Get user appointments
export const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.user.id });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @desc    Update an appointment
export const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Not found" });
    if (appointment.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const updatedAppt = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json({
      message: "Updated",
      userName: req.user.name,
      data: updatedAppt
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ... keep getAppointments and deleteAppointment same
// @desc    Delete an appointment
export const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: "Not found" });

    if (appointment.user.toString() !== req.user.id) {
      return res.status(401).json({ message: "User not authorized" });
    }

    await appointment.deleteOne();
    res.status(200).json({ message: "Appointment removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};