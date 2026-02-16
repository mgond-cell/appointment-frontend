import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./App.css";
import React, { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
  patient_name: "",
  doctor_name: "",
  appointment_date: "",
  appointment_time: "",
  fee: "",
  status: "Scheduled"
});


  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const total = appointments.length;
  const scheduled = appointments.filter(a => a.status === "Scheduled").length;
  const completed = appointments.filter(a => a.status === "Completed").length;
  const cancelled = appointments.filter(a => a.status === "Cancelled").length;

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    const res = await axios.get("http://localhost:5000/appointments");
    setAppointments(res.data);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/appointments/${id}`);
    fetchAppointments();
    toast.success("Appointment deleted!");
  };

  const handleEdit = (data) => {
setForm({
  patient_name: data.patient_name,
  doctor_name: data.doctor_name,
  appointment_date: data.appointment_date,
  appointment_time: data.appointment_time,
  fee: data.fee,
  status: data.status
});


    setEditingId(data.appointment_id);
    setShowModal(true);
  };

  const validateForm = () => {
  if (!form.patient_name.trim()) {
    alert("Patient name required");
    return false;
  }
  if (!form.doctor_name.trim()) {
    alert("Doctor name required");
    return false;
  }
  if (!form.appointment_date) {
    alert("Date required");
    return false;
  }
  if (!form.appointment_time) {
    alert("Time required");
    return false;
  }
  if (form.fee === "" || Number(form.fee) < 0) {
    alert("Fee must be positive");
    return false;
  }
  return true;
};


  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/appointments/${editingId}`,
          form
        );
        toast.success("Appointment updated!");
        setEditingId(null);
      } else {
        await axios.post(
          "http://localhost:5000/appointments",
          form
        );
        toast.success("Appointment added!");
      }

      fetchAppointments();
      setShowModal(false);

      setForm({
  patient_name: "",
  doctor_name: "",
  appointment_date: "",
  appointment_time: "",
  fee: "",
  status: "Scheduled"
});


    } catch {
      toast.error("Something went wrong!");
    }
  };

  return (
    <div className="container">

      {/* Stats */}
      <div className="stats">
        <div className="card"><h3>Total</h3><p>{total}</p></div>
        <div className="card"><h3>Scheduled</h3><p>{scheduled}</p></div>
        <div className="card"><h3>Completed</h3><p>{completed}</p></div>
        <div className="card"><h3>Cancelled</h3><p>{cancelled}</p></div>
      </div>

      <button className="add-btn" onClick={() => setShowModal(true)}>
        + Add Appointment
      </button>

      {/* Table */}
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Time</th>
            <th>Fee</th>
            <th>Status</th>
            <th>Days Left</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {appointments.map((a) => (
            <tr key={a.appointment_id}>
              <td>{a.appointment_id}</td>
              <td>{a.patient_name}</td>
              <td>{a.doctor_name}</td>
              <td>{a.appointment_date}</td>
              <td>{a.appointment_time}</td>
              <td>{a.fee}</td>

              <td>
                <span className={`badge ${(a.status || "scheduled").toLowerCase()}`}>
  {a.status || "Scheduled"}
</span>

              </td>

              <td>
  {Math.max(
    0,
    Math.ceil(
      (new Date(a.appointment_date + "T00:00:00") -
        new Date().setHours(0, 0, 0, 0)) /
        (1000 * 60 * 60 * 24)
    )
  )}
</td>


              <td>
                <button onClick={() => handleEdit(a)}>Edit</button>
                <button onClick={() => handleDelete(a.appointment_id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {showModal && (
        <div className="modal-bg">
          <div className="modal">
            <h3>{editingId ? "Edit" : "Add"} Appointment</h3>

            <input name="patient_name" placeholder="Patient" onChange={handleChange} />
<input
  name="doctor_name"
  placeholder="Doctor"
  value={form.doctor_name}
  onChange={handleChange}
/>
<input
  type="date"
  name="appointment_date"
  value={form.appointment_date}
  onChange={handleChange}
/>
<input
  type="time"
  name="appointment_time"
  value={form.appointment_time}
  onChange={handleChange}
/>            

<input
  name="fee"
  placeholder="Fee"
  value={form.fee}
  onChange={handleChange}
/>

            <button onClick={handleSubmit}>Save</button>
            <button onClick={() => setShowModal(false)}>Close</button>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}

export default App;
