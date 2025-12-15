import './Footer.css';

const Footer = () => {
    return (
        <footer>
            <div className="footer-content">
                <div className="footer-section">
                    <div className="footer-logo">
                        <h3>TOPCIT Review</h3>
                        <p>Your trusted partner for TOPCIT certification success</p>
                    </div>
                </div>
                <div className="footer-section">
                    <h4>Study Resources</h4>
                    <ul>
                        <li><a href="#">Programming</a></li>
                        <li><a href="#">Database</a></li>
                        <li><a href="#">Networking</a></li>
                        <li><a href="#">System Analysis</a></li>
                    </ul>
                </div>
                <div className="footer-section">
                    <h4>Support</h4>
                    <ul>
                        <li><a href="#">Help Center</a></li>
                        <li><a href="#">Contact Us</a></li>
                        <li><a href="#">FAQ</a></li>
                        <li><a href="#">Community</a></li>
                    </ul>
                </div>
                <div className="footer-section">
                    <h4>About</h4>
                    <ul>
                        <li><a href="#">About TOPCIT</a></li>
                        <li><a href="#">Certification Info</a></li>
                        <li><a href="#">Privacy Policy</a></li>
                        <li><a href="#">Terms of Service</a></li>
                    </ul>
                </div>
            </div>
            <div className="footer-bottom">
                <p>&copy; 2025 TOPCIT Review Platform. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
