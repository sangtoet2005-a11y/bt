import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Container, Form, Button, Alert, Spinner, Navbar } from 'react-bootstrap';

const API_URL = 'http://localhost:9000';

function SubjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [subject, setSubject] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    curriculum: '',
    semester: '',
    credits: '',
    preRequisites: '',
    description: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      navigate('/login');
      return;
    }
    fetchSubjectDetail();
  }, [id, navigate]);

  const parsePreRequisitesToString = (preReqs) => {
    if (!preReqs) return '';
    let list = [];
    if (Array.isArray(preReqs)) {
      list = preReqs.flatMap((item) =>
        typeof item === 'string' ? item.split(/[;,]/) : item
      );
    } else if (typeof preReqs === 'string') {
      list = preReqs.split(/[;,]/);
    }
    list = list.map((s) => String(s).trim()).filter(Boolean);
    return list.join(', ');
  };

  const fetchSubjectDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/subjects/${id}`);
      const data = response.data;
      setSubject(data);
      setFormData({
        code: data.code || '',
        name: data.name || '',
        curriculum: data.curriculum || '',
        semester: data.semester !== undefined ? data.semester : '',
        credits: data.credits !== undefined ? data.credits : '',
        preRequisites: parsePreRequisitesToString(data.preRequisites),
        description: data.description || ''
      });
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch subject details.');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditSave = async () => {
    if (!isEditing) {
      setIsEditing(true);
      setSuccessMsg('');
      return;
    }

    try {
      const preReqArray = formData.preRequisites
        ? formData.preRequisites
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const updatedData = {
        ...subject,
        code: formData.code,
        name: formData.name,
        curriculum: formData.curriculum,
        semester: Number(formData.semester),
        credits: Number(formData.credits),
        preRequisites: preReqArray,
        description: formData.description
      };

      await axios.put(`${API_URL}/subjects/${id}`, updatedData);
      setSubject(updatedData);
      setIsEditing(false);
      setSuccessMsg('Subject updated successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to save subject details.');
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this subject?');
    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/subjects/${id}`);
      navigate('/syllabus');
    } catch (err) {
      console.error(err);
      setError('Failed to delete subject.');
    }
  };

  return (
    <div>
      <Navbar bg="dark" variant="dark" className="p-1">
        <Container fluid>
          <span className="text-white">Subject Detail Management</span>
          <Button variant="dark" size="sm" onClick={() => navigate('/syllabus')} className="border">
            Back to List
          </Button>
        </Container>
      </Navbar>

      <div style={{ padding: '15px' }}>
        <h3>Subject Information</h3>

        {successMsg && <Alert variant="success">{successMsg}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div>Loading...</div>
        ) : (
          <Form>
            <div style={{ marginBottom: '10px' }}>
              <label>Code</label>
              <br />
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                readOnly={!isEditing}
                style={{ width: '100%', padding: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label>Name</label>
              <br />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                readOnly={!isEditing}
                style={{ width: '100%', padding: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label>Curriculum</label>
              <br />
              <input
                type="text"
                name="curriculum"
                value={formData.curriculum}
                onChange={handleChange}
                readOnly={!isEditing}
                style={{ width: '100%', padding: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label>Semester</label>
              <br />
              <input
                type="number"
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                readOnly={!isEditing}
                style={{ width: '100%', padding: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label>Credits</label>
              <br />
              <input
                type="number"
                name="credits"
                value={formData.credits}
                onChange={handleChange}
                readOnly={!isEditing}
                style={{ width: '100%', padding: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '10px' }}>
              <label>Pre-requisites</label>
              <br />
              <input
                type="text"
                name="preRequisites"
                value={formData.preRequisites}
                onChange={handleChange}
                readOnly={!isEditing}
                style={{ width: '100%', padding: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label>Description</label>
              <br />
              <textarea
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                readOnly={!isEditing}
                style={{ width: '100%', padding: '4px' }}
              />
            </div>

            <div>
              <button
                type="button"
                onClick={handleEditSave}
                style={{ marginRight: '10px', padding: '5px 15px', background: '#000', color: '#fff' }}
              >
                {isEditing ? 'Save' : 'Edit'}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                style={{ padding: '5px 15px', background: '#555', color: '#fff' }}
              >
                Delete
              </button>
            </div>
          </Form>
        )}
      </div>
    </div>
  );
}

export default SubjectDetail;