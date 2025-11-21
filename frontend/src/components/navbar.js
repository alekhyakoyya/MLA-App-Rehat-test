import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { useLocation, Link } from 'react-router-dom';

const NavbarComponent = ({ onLogout }) => {
  const location = useLocation();

  return (
    <Navbar className="nav-back custom-navbar" expand="lg" collapseOnSelect>
      <Container fluid>
        <Navbar.Toggle aria-controls="responsive-navbar-nav" />
        <Navbar.Collapse id="responsive-navbar-nav">
        <Nav className="me-auto">
          <Nav.Link as={Link} to="/trackExercise"
            className={`custom-nav-link ${location.pathname === '/trackExercise' ? 'active-nav' : ''}`}
          >
            Track New Exercise
          </Nav.Link>
          <Nav.Link as={Link} to="/statistics" className={`custom-nav-link ${location.pathname === '/statistics' ? 'active-nav' : ''}`}>
            Statistics
          </Nav.Link>
          <Nav.Link as={Link} to="/journal" className={`custom-nav-link ${location.pathname === '/journal' ? 'active-nav' : ''}`}>
            Weekly Journal
          </Nav.Link>
          <Nav.Link className="custom-nav-link" onClick={onLogout}>
            Logout
          </Nav.Link>
        </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavbarComponent;