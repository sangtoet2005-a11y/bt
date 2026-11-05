import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Container, Table, Form, Button, Row, Col, Spinner, Alert } from 'react-bootstrap';
import NavigationBar from './Navbar';

const API_URL = 'http://localhost:9000';

function Syllabus() {
  const [subjects, setSubjects] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [searchBy, setSearchBy] = useState('Code');
  const [keyword, setKeyword] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
      return;
    }
    try {
      setUser(JSON.parse(storedUser));
    } catch {
      localStorage.removeItem('user');
      navigate('/login');
      return;
    }
    fetchSubjects();
  }, [navigate]);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/subjects`);
      setSubjects(response.data);
      setFilteredSubjects(response.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch subjects.');
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const query = keyword.trim().toLowerCase();
    if (!query) {
      setFilteredSubjects(subjects);
      return;
    }

    const filtered = subjects.filter((sub) => {
      if (searchBy === 'Code') {
        return (sub.code || '').toLowerCase().includes(query);
      } else if (searchBy === 'Name') {
        return (sub.name || '').toLowerCase().includes(query);
      }
      return true;
    });

    setFilteredSubjects(filtered);
  };

  const formatPreRequisites = (preReqs) => {
    if (!preReqs) return 'None';
    let list = [];
    if (Array.isArray(preReqs)) {
      if (preReqs.length === 0) return 'None';
      list = preReqs.flatMap((item) =>
        typeof item === 'string' ? item.split(/[;,]/) : item
      );
    } else if (typeof preReqs === 'string') {
      list = preReqs.split(/[;,]/);
    }
    list = list.map((s) => String(s).trim()).filter(Boolean);
    return list.length > 0 ? list.join(', ') : 'None';
  };

  return (
    <div>
      <NavigationBar user={user} />

      <div style={{ padding: '15px' }}>
        <h2 className="mb-3">Syllabus Management</h2>

        <Form onSubmit={handleSearch} className="mb-3">
          <Row className="g-2" style={{ maxWidth: '600px' }}>
            <Col xs="auto">
              <label>Search by:</label>
            </Col>
            <Col xs="auto" style={{ width: '120px' }}>
              <Form.Select
                value={searchBy}
                onChange={(e) => setSearchBy(e.target.value)}
                size="sm"
              >
                <option value="Code">Code</option>
                <option value="Name">Name</option>
              </Form.Select>
            </Col>
            <Col>
              <Form.Control
                type="text"
                placeholder="Enter keyword..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                size="sm"
              />
            </Col>
            <Col xs="auto">
              <button
                type="submit"
                style={{ padding: '4px 12px', background: '#000', color: '#fff', border: 'none' }}
              >
                Search
              </button>
            </Col>
          </Row>
        </Form>

        <h4 className="mb-3">Subject List</h4>

        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <Alert variant="danger">{error}</Alert>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <Table bordered style={{ border: '1px solid #000' }}>
              <thead>
                <tr style={{ backgroundColor: '#000', color: '#fff' }}>
                  <th style={{ backgroundColor: '#000', color: '#fff' }}>Code</th>
                  <th style={{ backgroundColor: '#000', color: '#fff' }}>Name</th>
                  <th style={{ backgroundColor: '#000', color: '#fff' }}>Curriculum</th>
                  <th style={{ backgroundColor: '#000', color: '#fff', textAlign: 'center' }}>Semester</th>
                  <th style={{ backgroundColor: '#000', color: '#fff', textAlign: 'center' }}>Credits</th>
                  <th style={{ backgroundColor: '#000', color: '#fff' }}>Pre-requisites</th>
                  <th style={{ backgroundColor: '#000', color: '#fff' }}>Description</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubjects.length > 0 ? (
                  filteredSubjects.map((sub) => (
                    <tr key={sub.id}>
                      <td>
                        <Link
                          to={`/subject/${sub.id}`}
                          style={{ color: '#000', fontWeight: 'bold', textDecoration: 'underline' }}
                        >
                          {sub.code}
                        </Link>
                      </td>
                      <td>{sub.name}</td>
                      <td>{sub.curriculum}</td>
                      <td style={{ textAlign: 'center' }}>{sub.semester}</td>
                      <td style={{ textAlign: 'center' }}>{sub.credits}</td>
                      <td>{formatPreRequisites(sub.preRequisites)}</td>
                      <td>{sub.description}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '15px' }}>
                      No subjects found.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Syllabus;