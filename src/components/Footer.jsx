import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo size={42} tagline="Learn with purpose" />
            <p>
              Expertly organised revision notes, exam-style practice, original practice papers and study resources for Cambridge International and
              Uganda National Curriculum students.
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/subjects">Subjects</Link>
            <Link to="/past-papers">Past Papers</Link>
            <Link to="/revision-notes">Revision Notes</Link>
            <Link to="/practice">Practice Questions</Link>
            <Link to="/study-resources">Study Resources</Link>
            <Link to="/videos">Video Studies</Link>
          </div>

          <div className="footer-col">
            <h4>Learn</h4>
            <Link to="/pricing">Donate</Link>
            <Link to="/dashboard">Student Dashboard</Link>
            <Link to="/register">Create an account</Link>
            <Link to="/login">Sign in</Link>
            <Link to="/search">Search the library</Link>
          </div>

          <div className="footer-col">
            <h4>Curricula</h4>
            <Link to="/subjects?curriculum=cambridge">Cambridge IGCSE &amp; O Level</Link>
            <Link to="/subjects?curriculum=cambridge">Cambridge AS &amp; A Level</Link>
            <Link to="/subjects?curriculum=uganda">UNEB UCE</Link>
            <Link to="/subjects?curriculum=uganda">UNEB UACE</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {YEAR} SE-INTELLECT. Built for focused, confident revision.</p>
          <p className="footer-note">
            Practice papers on SE-INTELLECT are original materials unless clearly marked as official. We never fabricate official examination papers.
          </p>
        </div>
      </div>
    </footer>
  );
}
