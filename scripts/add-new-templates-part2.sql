-- Template 10: Fitness Trainer
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Fitness Coach',
'Dynamic fitness and wellness template for personal trainers and fitness professionals',
'<div class="card fitness-coach">
    <div class="header-section">
        <div class="trainer-photo">
            <div class="photo-container">
                <div class="photo-placeholder">{{photo_url}}</div>
                <div class="fitness-badge">💪</div>
            </div>
        </div>
        <div class="trainer-info">
            <h1 class="trainer-name">{{name}}</h1>
            <p class="trainer-specialty">{{specialty}}</p>
            <p class="trainer-motto">"{{motto}}"</p>
        </div>
    </div>
    <div class="credentials-section">
        <h3>Certifications</h3>
        <div class="credentials-list">
            <span class="credential-badge">{{certification_1}}</span>
            <span class="credential-badge">{{certification_2}}</span>
            <span class="credential-badge">{{certification_3}}</span>
        </div>
    </div>
    <div class="services-section">
        <h3>Training Programs</h3>
        <div class="programs-grid">
            <div class="program-item">
                <div class="program-icon">🏋️</div>
                <div class="program-info">
                    <h4 class="program-name">{{program_1}}</h4>
                    <p class="program-duration">{{duration_1}}</p>
                    <p class="program-price">{{price_1}}</p>
                </div>
            </div>
            <div class="program-item">
                <div class="program-icon">🏃</div>
                <div class="program-info">
                    <h4 class="program-name">{{program_2}}</h4>
                    <p class="program-duration">{{duration_2}}</p>
                    <p class="program-price">{{price_2}}</p>
                </div>
            </div>
            <div class="program-item">
                <div class="program-icon">🧘</div>
                <div class="program-info">
                    <h4 class="program-name">{{program_3}}</h4>
                    <p class="program-duration">{{duration_3}}</p>
                    <p class="program-price">{{price_3}}</p>
                </div>
            </div>
        </div>
    </div>
    <div class="stats-section">
        <div class="stat-item">
            <div class="stat-number">{{clients_trained}}</div>
            <div class="stat-label">Clients Trained</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">{{years_experience}}</div>
            <div class="stat-label">Years Experience</div>
        </div>
        <div class="stat-item">
            <div class="stat-number">{{success_stories}}</div>
            <div class="stat-label">Success Stories</div>
        </div>
    </div>
    <div class="availability-section">
        <h3>Available Hours</h3>
        <div class="schedule-grid">
            <div class="schedule-item">
                <span class="day">Monday - Friday</span>
                <span class="time">{{weekday_hours}}</span>
            </div>
            <div class="schedule-item">
                <span class="day">Saturday</span>
                <span class="time">{{saturday_hours}}</span>
            </div>
            <div class="schedule-item">
                <span class="day">Sunday</span>
                <span class="time">{{sunday_hours}}</span>
            </div>
        </div>
    </div>
    <div class="contact-section">
        <div class="contact-methods">
            <a href="tel:{{phone}}" class="contact-btn primary">
                <span class="btn-icon">📞</span>
                <span class="btn-text">Call Now</span>
            </a>
            <a href="{{booking_url}}" class="contact-btn secondary">
                <span class="btn-icon">📅</span>
                <span class="btn-text">Book Session</span>
            </a>
        </div>
        <div class="social-links">
            <a href="{{instagram_url}}" class="social-link">📷 Instagram</a>
            <a href="{{youtube_url}}" class="social-link">📺 YouTube</a>
            <a href="mailto:{{email}}" class="social-link">✉️ Email</a>
        </div>
    </div>
</div>',
'.fitness-coach {
    background: linear-gradient(135deg, #e74c3c 0%, #c0392b 50%, #8e44ad 100%);
    color: white;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 25px 50px rgba(0,0,0,0.2);
    max-width: 400px;
    font-family: "Inter", sans-serif;
    position: relative;
}
.fitness-coach::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 60%);
    pointer-events: none;
}
.fitness-coach .header-section {
    padding: 2.5rem 2rem;
    text-align: center;
    position: relative;
}
.fitness-coach .trainer-photo {
    margin-bottom: 1.5rem;
    display: inline-block;
}
.fitness-coach .photo-container {
    position: relative;
    display: inline-block;
}
.fitness-coach .photo-placeholder {
    width: 110px;
    height: 110px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    border: 4px solid rgba(255,255,255,0.3);
    overflow: hidden;
}
.fitness-coach .fitness-badge {
    position: absolute;
    bottom: 5px;
    right: 5px;
    background: #f39c12;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    border: 3px solid white;
}
.fitness-coach .trainer-name {
    font-size: 1.8rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}
.fitness-coach .trainer-specialty {
    font-size: 1.1rem;
    font-weight: 600;
    margin: 0 0 1rem 0;
    color: #f39c12;
}
.fitness-coach .trainer-motto {
    font-size: 0.95rem;
    color: rgba(255,255,255,0.9);
    margin: 0;
    font-style: italic;
}
.fitness-coach .credentials-section {
    padding: 1.5rem 2rem;
    background: rgba(255,255,255,0.1);
    text-align: center;
}
.fitness-coach .credentials-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
}
.fitness-coach .credentials-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    justify-content: center;
}
.fitness-coach .credential-badge {
    background: rgba(255,255,255,0.2);
    padding: 0.5rem 0.8rem;
    border-radius: 15px;
    font-size: 0.8rem;
    font-weight: 600;
    border: 1px solid rgba(255,255,255,0.2);
}
.fitness-coach .services-section {
    padding: 2rem;
}
.fitness-coach .services-section h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
}
.fitness-coach .programs-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
.fitness-coach .program-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.2rem;
    background: rgba(255,255,255,0.1);
    border-radius: 12px;
    border-left: 4px solid #f39c12;
}
.fitness-coach .program-icon {
    font-size: 1.8rem;
    width: 50px;
    text-align: center;
}
.fitness-coach .program-info {
    flex: 1;
}
.fitness-coach .program-name {
    font-size: 1rem;
    font-weight: 700;
    margin: 0 0 0.3rem 0;
}
.fitness-coach .program-duration {
    font-size: 0.85rem;
    color: rgba(255,255,255,0.8);
    margin: 0 0 0.3rem 0;
}
.fitness-coach .program-price {
    font-size: 0.9rem;
    color: #f39c12;
    font-weight: 600;
    margin: 0;
}
.fitness-coach .stats-section {
    padding: 2rem;
    display: flex;
    justify-content: space-around;
    text-align: center;
    background: rgba(0,0,0,0.1);
}
.fitness-coach .stat-item {
    flex: 1;
}
.fitness-coach .stat-number {
    font-size: 1.6rem;
    font-weight: 700;
    color: #f39c12;
    margin-bottom: 0.3rem;
}
.fitness-coach .stat-label {
    font-size: 0.8rem;
    color: rgba(255,255,255,0.8);
    font-weight: 500;
}
.fitness-coach .availability-section {
    padding: 2rem;
    background: rgba(255,255,255,0.05);
}
.fitness-coach .availability-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    text-align: center;
}
.fitness-coach .schedule-grid {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}
.fitness-coach .schedule-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.8rem;
    background: rgba(255,255,255,0.05);
    border-radius: 8px;
}
.fitness-coach .day {
    font-weight: 600;
    font-size: 0.9rem;
}
.fitness-coach .time {
    font-size: 0.85rem;
    color: #f39c12;
    font-weight: 500;
}
.fitness-coach .contact-section {
    padding: 2rem;
}
.fitness-coach .contact-methods {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
}
.fitness-coach .contact-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    padding: 1rem;
    border-radius: 10px;
    text-decoration: none;
    font-weight: 600;
    transition: transform 0.2s ease;
}
.fitness-coach .contact-btn:hover {
    transform: translateY(-2px);
}
.fitness-coach .contact-btn.primary {
    background: #f39c12;
    color: white;
}
.fitness-coach .contact-btn.secondary {
    background: rgba(255,255,255,0.1);
    color: white;
    border: 1px solid rgba(255,255,255,0.2);
}
.fitness-coach .btn-icon {
    font-size: 1.1rem;
}
.fitness-coach .btn-text {
    font-size: 0.9rem;
}
.fitness-coach .social-links {
    display: flex;
    justify-content: center;
    gap: 1rem;
}
.fitness-coach .social-link {
    padding: 0.6rem 1rem;
    background: rgba(255,255,255,0.1);
    color: white;
    text-decoration: none;
    border-radius: 8px;
    font-size: 0.8rem;
    font-weight: 500;
    transition: background-color 0.2s ease;
}
.fitness-coach .social-link:hover {
    background: rgba(255,255,255,0.15);
}',
true
);

-- Template 11: Food Industry
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Chef Professional',
'Culinary template perfect for chefs, restaurants, and food industry professionals',
'<div class="card chef-professional">
    <div class="header-section">
        <div class="chef-photo">
            <div class="photo-frame">
                <div class="photo-placeholder">{{photo_url}}</div>
                <div class="chef-hat">👨‍🍳</div>
            </div>
        </div>
        <div class="chef-info">
            <h1 class="chef-name">{{name}}</h1>
            <p class="chef-title">{{title}}</p>
            <p class="restaurant-name">{{restaurant_name}}</p>
            <div class="rating-stars">
                <span class="stars">{{rating_stars}}</span>
                <span class="rating-text">{{rating_text}}</span>
            </div>
        </div>
    </div>
    <div class="specialties-section">
        <h3>Culinary Specialties</h3>
        <div class="cuisine-tags">
            <span class="cuisine-tag french">{{specialty_1}}</span>
            <span class="cuisine-tag italian">{{specialty_2}}</span>
            <span class="cuisine-tag modern">{{specialty_3}}</span>
        </div>
    </div>
    <div class="signature-dishes">
        <h3>Signature Dishes</h3>
        <div class="dishes-grid">
            <div class="dish-item">
                <div class="dish-image">{{dish_1_image}}</div>
                <div class="dish-info">
                    <h4 class="dish-name">{{dish_1_name}}</h4>
                    <p class="dish-description">{{dish_1_description}}</p>
                    <span class="dish-price">{{dish_1_price}}</span>
                </div>
            </div>
            <div class="dish-item">
                <div class="dish-image">{{dish_2_image}}</div>
                <div class="dish-info">
                    <h4 class="dish-name">{{dish_2_name}}</h4>
                    <p class="dish-description">{{dish_2_description}}</p>
                    <span class="dish-price">{{dish_2_price}}</span>
                </div>
            </div>
        </div>
    </div>
    <div class="experience-section">
        <div class="experience-stats">
            <div class="stat">
                <div class="stat-number">{{years_experience}}</div>
                <div class="stat-label">Years Experience</div>
            </div>
            <div class="stat">
                <div class="stat-number">{{awards}}</div>
                <div class="stat-label">Awards</div>
            </div>
            <div class="stat">
                <div class="stat-number">{{restaurants}}</div>
                <div class="stat-label">Restaurants</div>
            </div>
        </div>
    </div>
    <div class="services-section">
        <h3>Services Offered</h3>
        <div class="services-list">
            <div class="service-item">
                <span class="service-icon">🍽️</span>
                <span class="service-name">{{service_1}}</span>
            </div>
            <div class="service-item">
                <span class="service-icon">👥</span>
                <span class="service-name">{{service_2}}</span>
            </div>
            <div class="service-item">
                <span class="service-icon">📚</span>
                <span class="service-name">{{service_3}}</span>
            </div>
            <div class="service-item">
                <span class="service-icon">🎂</span>
                <span class="service-name">{{service_4}}</span>
            </div>
        </div>
    </div>
    <div class="contact-reservation">
        <div class="restaurant-details">
            <div class="detail-item">
                <span class="detail-icon">📍</span>
                <span class="detail-text">{{address}}</span>
            </div>
            <div class="detail-item">
                <span class="detail-icon">📞</span>
                <span class="detail-text">{{phone}}</span>
            </div>
            <div class="detail-item">
                <span class="detail-icon">🕒</span>
                <span class="detail-text">{{hours}}</span>
            </div>
        </div>
        <div class="action-buttons">
            <a href="{{reservation_url}}" class="reserve-btn">Make Reservation</a>
            <a href="{{menu_url}}" class="menu-btn">View Menu</a>
        </div>
    </div>
</div>',
'.chef-professional {
    background: linear-gradient(135deg, #d35400 0%, #e67e22 50%, #f39c12 100%);
    color: white;
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 25px 50px rgba(0,0,0,0.15);
    max-width: 420px;
    font-family: "Inter", sans-serif;
    position: relative;
}
.chef-professional::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%);
    pointer-events: none;
}
.chef-professional .header-section {
    padding: 2.5rem 2rem;
    text-align: center;
    background: rgba(255,255,255,0.1);
}
.chef-professional .chef-photo {
    margin-bottom: 1.5rem;
    display: inline-block;
}
.chef-professional .photo-frame {
    position: relative;
    display: inline-block;
}
.chef-professional .photo-placeholder {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    border: 4px solid rgba(255,255,255,0.3);
    overflow: hidden;
}
.chef-professional .chef-hat {
    position: absolute;
    top: -10px;
    right: 5px;
    font-size: 2rem;
    background: rgba(255,255,255,0.2);
    border-radius: 50%;
    width: 45px;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid rgba(255,255,255,0.3);
}
.chef-professional .chef-name {
    font-size: 1.8rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}
.chef-professional .chef-title {
    font-size: 1.1rem;
    font-weight: 600;
    margin: 0 0 0.5rem 0;
    color: rgba(255,255,255,0.9);
}
.chef-professional .restaurant-name {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 1rem 0;
    color: #fff3cd;
}
.chef-professional .rating-stars {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
}
.chef-professional .stars {
    font-size: 1.2rem;
    color: #ffd700;
}
.chef-professional .rating-text {
    font-size: 0.9rem;
    color: rgba(255,255,255,0.8);
}
.chef-professional .specialties-section {
    padding: 2rem;
}
.chef-professional .specialties-section h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    text-align: center;
}
.chef-professional .cuisine-tags {
    display: flex;
    justify-content: center;
    gap: 0.8rem;
    flex-wrap: wrap;
}
.chef-professional .cuisine-tag {
    padding: 0.6rem 1rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
    border: 2px solid rgba(255,255,255,0.2);
    background: rgba(255,255,255,0.1);
}
.chef-professional .signature-dishes {
    padding: 2rem;
    background: rgba(255,255,255,0.05);
}
.chef-professional .signature-dishes h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
}
.chef-professional .dishes-grid {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
}
.chef-professional .dish-item {
    display: flex;
    gap: 1rem;
    padding: 1.2rem;
    background: rgba(255,255,255,0.1);
    border-radius: 12px;
    border-left: 4px solid #ffd700;
}
.chef-professional .dish-image {
    width: 70px;
    height: 70px;
    border-radius: 8px;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    color: rgba(255,255,255,0.8);
    flex-shrink: 0;
    overflow: hidden;
}
.chef-professional .dish-info {
    flex: 1;
}
.chef-professional .dish-name {
    font-size: 1rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    color: #fff3cd;
}
.chef-professional .dish-description {
    font-size: 0.8rem;
    color: rgba(255,255,255,0.8);
    margin: 0 0 0.5rem 0;
    line-height: 1.3;
}
.chef-professional .dish-price {
    font-size: 0.9rem;
    color: #ffd700;
    font-weight: 600;
}
.chef-professional .experience-section {
    padding: 2rem;
}
.chef-professional .experience-stats {
    display: flex;
    justify-content: space-around;
    text-align: center;
}
.chef-professional .stat {
    flex: 1;
}
.chef-professional .stat-number {
    font-size: 1.8rem;
    font-weight: 700;
    color: #ffd700;
    margin-bottom: 0.3rem;
}
.chef-professional .stat-label {
    font-size: 0.8rem;
    color: rgba(255,255,255,0.8);
    font-weight: 500;
}
.chef-professional .services-section {
    padding: 2rem;
    background: rgba(255,255,255,0.05);
}
.chef-professional .services-section h3 {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    text-align: center;
}
.chef-professional .services-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.8rem;
}
.chef-professional .service-item {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.8rem;
    background: rgba(255,255,255,0.08);
    border-radius: 8px;
}
.chef-professional .service-icon {
    font-size: 1.2rem;
    width: 25px;
    text-align: center;
}
.chef-professional .service-name {
    font-size: 0.85rem;
    font-weight: 600;
}
.chef-professional .contact-reservation {
    padding: 2rem;
}
.chef-professional .restaurant-details {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    margin-bottom: 2rem;
}
.chef-professional .detail-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.8rem;
    background: rgba(255,255,255,0.05);
    border-radius: 8px;
}
.chef-professional .detail-icon {
    font-size: 1.1rem;
    width: 25px;
    text-align: center;
    color: #ffd700;
}
.chef-professional .detail-text {
    font-size: 0.9rem;
    font-weight: 500;
}
.chef-professional .action-buttons {
    display: flex;
    gap: 1rem;
}
.chef-professional .reserve-btn {
    flex: 1;
    background: #ffd700;
    color: #333;
    padding: 1rem;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    text-align: center;
    transition: background-color 0.2s ease;
}
.chef-professional .reserve-btn:hover {
    background: #ffed4e;
}
.chef-professional .menu-btn {
    flex: 1;
    background: rgba(255,255,255,0.1);
    color: white;
    padding: 1rem;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    text-align: center;
    border: 1px solid rgba(255,255,255,0.2);
    transition: background-color 0.2s ease;
}
.chef-professional .menu-btn:hover {
    background: rgba(255,255,255,0.15);
}',
true
);

-- Template 12: Influencer/Content Creator
INSERT INTO templates (id, name, description, html_structure, css_styles, is_active) VALUES (
uuid_generate_v4(),
'Content Creator',
'Modern social media template perfect for influencers, content creators, and digital personalities',
'<div class="card content-creator">
    <div class="hero-section">
        <div class="creator-avatar">
            <div class="avatar-container">
                <div class="avatar-image">{{photo_url}}</div>
                <div class="online-indicator"></div>
            </div>
            <div class="verification-badge">✓</div>
        </div>
        <div class="creator-info">
            <h1 class="creator-name">{{name}}</h1>
            <p class="creator-handle">@{{username}}</p>
            <p class="creator-tagline">{{tagline}}</p>
        </div>
    </div>
    <div class="stats-section">
        <div class="social-stat">
            <div class="stat-platform">📺 YouTube</div>
            <div class="stat-followers">{{youtube_subscribers}}</div>
        </div>
        <div class="social-stat">
            <div class="stat-platform">📷 Instagram</div>
            <div class="stat-followers">{{instagram_followers}}</div>
        </div>
        <div class="social-stat">
            <div class="stat-platform">🎵 TikTok</div>
            <div class="stat-followers">{{tiktok_followers}}</div>
        </div>
    </div>
    <div class="content-categories">
        <h3>Content Categories</h3>
        <div class="category-tags">
            <span class="category-tag lifestyle">{{category_1}}</span>
            <span class="category-tag tech">{{category_2}}</span>
            <span class="category-tag gaming">{{category_3}}</span>
            <span class="category-tag education">{{category_4}}</span>
        </div>
    </div>
    <div class="recent-content">
        <h3>Latest Content</h3>
        <div class="content-grid">
            <div class="content-item">
                <div class="content-thumbnail">{{content_1_image}}</div>
                <div class="content-info">
                    <p class="content-title">{{content_1_title}}</p>
                    <div class="content-meta">
                        <span class="content-views">{{content_1_views}} views</span>
                        <span class="content-date">{{content_1_date}}</span>
                    </div>
                </div>
            </div>
            <div class="content-item">
                <div class="content-thumbnail">{{content_2_image}}</div>
                <div class="content-info">
                    <p class="content-title">{{content_2_title}}</p>
                    <div class="content-meta">
                        <span class="content-views">{{content_2_views}} views</span>
                        <span class="content-date">{{content_2_date}}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <div class="collaboration-section">
        <h3>Work With Me</h3>
        <div class="collab-options">
            <div class="collab-item">
                <span class="collab-icon">🤝</span>
                <span class="collab-text">{{collab_option_1}}</span>
            </div>
            <div class="collab-item">
                <span class="collab-icon">📺</span>
                <span class="collab-text">{{collab_option_2}}</span>
            </div>
            <div class="collab-item">
                <span class="collab-icon">✍️</span>
                <span class="collab-text">{{collab_option_3}}</span>
            </div>
        </div>
    </div>
    <div class="contact-section">
        <div class="contact-info">
            <div class="contact-item">
                <span class="contact-icon">💼</span>
                <span class="contact-text">{{business_email}}</span>
            </div>
            <div class="contact-item">
                <span class="contact-icon">🌐</span>
                <span class="contact-text">{{website}}</span>
            </div>
        </div>
        <div class="social-links">
            <a href="{{youtube_url}}" class="social-btn youtube">YouTube</a>
            <a href="{{instagram_url}}" class="social-btn instagram">Instagram</a>
            <a href="{{tiktok_url}}" class="social-btn tiktok">TikTok</a>
            <a href="{{twitter_url}}" class="social-btn twitter">Twitter</a>
        </div>
    </div>
</div>',
'.content-creator {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
    color: white;
    border-radius: 25px;
    overflow: hidden;
    box-shadow: 0 30px 60px rgba(0,0,0,0.15);
    max-width: 400px;
    font-family: "Inter", sans-serif;
    position: relative;
}
.content-creator::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 30% 20%, rgba(255,255,255,0.1) 0%, transparent 60%);
    pointer-events: none;
}
.content-creator .hero-section {
    padding: 2.5rem 2rem;
    text-align: center;
    position: relative;
}
.content-creator .creator-avatar {
    margin-bottom: 1.5rem;
    display: inline-block;
    position: relative;
}
.content-creator .avatar-container {
    position: relative;
    display: inline-block;
}
.content-creator .avatar-image {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    border: 4px solid rgba(255,255,255,0.3);
    overflow: hidden;
    position: relative;
}
.content-creator .online-indicator {
    position: absolute;
    bottom: 8px;
    right: 8px;
    width: 20px;
    height: 20px;
    background: #48bb78;
    border-radius: 50%;
    border: 3px solid white;
}
.content-creator .verification-badge {
    position: absolute;
    top: 0;
    right: 0;
    background: #3b82f6;
    color: white;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    font-weight: bold;
    border: 3px solid white;
}
.content-creator .creator-name {
    font-size: 1.8rem;
    font-weight: 700;
    margin: 0 0 0.3rem 0;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}
.content-creator .creator-handle {
    font-size: 1rem;
    font-weight: 600;
    margin: 0 0 0.8rem 0;
    color: rgba(255,255,255,0.8);
}
.content-creator .creator-tagline {
    font-size: 0.95rem;
    color: rgba(255,255,255,0.9);
    margin: 0;
    line-height: 1.4;
}
.content-creator .stats-section {
    padding: 1.5rem 2rem;
    background: rgba(255,255,255,0.1);
}
.content-creator .social-stat {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.8rem 0;
    border-bottom: 1px solid rgba(255,255,255,0.1);
}
.content-creator .social-stat:last-child {
    border-bottom: none;
}
.content-creator .stat-platform {
    font-size: 0.9rem;
    font-weight: 600;
}
.content-creator .stat-followers {
    font-size: 1rem;
    font-weight: 700;
    color: #f093fb;
}
.content-creator .content-categories {
    padding: 2rem;
}
.content-creator .content-categories h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1rem 0;
    text-align: center;
}
.content-creator .category-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    justify-content: center;
}
.content-creator .category-tag {
    background: rgba(255,255,255,0.15);
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
    border: 1px solid rgba(255,255,255,0.2);
}
.content-creator .recent-content {
    padding: 2rem;
    background: rgba(255,255,255,0.05);
}
.content-creator .recent-content h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
}
.content-creator .content-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
.content-creator .content-item {
    display: flex;
    gap: 1rem;
    padding: 1rem;
    background: rgba(255,255,255,0.1);
    border-radius: 12px;
}
.content-creator .content-thumbnail {
    width: 80px;
    height: 60px;
    border-radius: 8px;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    color: rgba(255,255,255,0.8);
    flex-shrink: 0;
    overflow: hidden;
}
.content-creator .content-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
}
.content-creator .content-title {
    font-size: 0.9rem;
    font-weight: 600;
    margin: 0 0 0.5rem 0;
    line-height: 1.3;
}
.content-creator .content-meta {
    display: flex;
    gap: 1rem;
    font-size: 0.8rem;
    color: rgba(255,255,255,0.7);
}
.content-creator .collaboration-section {
    padding: 2rem;
}
.content-creator .collaboration-section h3 {
    font-size: 1.2rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    text-align: center;
}
.content-creator .collab-options {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
}
.content-creator .collab-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: rgba(255,255,255,0.1);
    border-radius: 10px;
}
.content-creator .collab-icon {
    font-size: 1.3rem;
    width: 30px;
    text-align: center;
}
.content-creator .collab-text {
    font-size: 0.9rem;
    font-weight: 600;
}
.content-creator .contact-section {
    padding: 2rem;
    background: rgba(0,0,0,0.1);
}
.content-creator .contact-info {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    margin-bottom: 2rem;
}
.content-creator .contact-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.8rem;
    background: rgba(255,255,255,0.05);
    border-radius: 8px;
}
.content-creator .contact-icon {
    font-size: 1.1rem;
    width: 25px;
    text-align: center;
}
.content-creator .contact-text {
    font-size: 0.9rem;
    font-weight: 500;
}
.content-creator .social-links {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.8rem;
}
.content-creator .social-btn {
    padding: 0.8rem;
    border-radius: 8px;
    text-decoration: none;
    color: white;
    font-weight: 600;
    font-size: 0.85rem;
    text-align: center;
    transition: transform 0.2s ease;
}
.content-creator .social-btn:hover {
    transform: translateY(-2px);
}
.content-creator .social-btn.youtube {
    background: #ff0000;
}
.content-creator .social-btn.instagram {
    background: linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%);
}
.content-creator .social-btn.tiktok {
    background: #000000;
}
.content-creator .social-btn.twitter {
    background: #1da1f2;
}',
true
);