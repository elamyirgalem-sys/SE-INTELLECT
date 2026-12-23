import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { usePageTitle } from '../lib/hooks.js';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="page">
      <div className="container container-narrow">
        <div className="card card-pad-lg notfound">
          <span className="empty-icon">
            <Compass size={28} />
          </span>
          <p className="notfound-code">404</p>
          <h1>This page has wandered off the syllabus.</h1>
          <p className="lead">The page you are looking for does not exist, or it may have been moved. Let&apos;s get you back to something useful.</p>
          <div className="row wrap center mt-2" style={{ '--gap': '10px' }}>
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={16} /> Back to home
            </Link>
            <Link to="/subjects" className="btn btn-secondary">
              Browse subjects
            </Link>
            <Link to="/past-papers" className="btn btn-secondary">
              Past papers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
