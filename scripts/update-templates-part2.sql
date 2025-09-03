-- Continuation of template updates (Part 2)

-- 5. Glass Morphism Template
UPDATE templates SET 
    html_structure = '
    <div class="card glass">
        <div class="background-blur"></div>
        <div class="card-content">
            <div class="glass-panel main-panel">
                <div class="profile-area">
                    <div class="avatar-container">
                        <div class="avatar">{{initials}}</div>
                        <div class="status-ring"></div>
                    </div>
                    <h1 class="name">{{name}}</h1>
                    <p class="title">{{title}}</p>
                    <p class="company">{{company}}</p>
                </div>
            </div>
            <div class="contact-panels">
                <div class="glass-panel contact-panel">
                    <div class="panel-icon">📧</div>
                    <div class="panel-content">
                        <div class="panel-label">Email</div>
                        <div class="panel-value">{{email}}</div>
                    </div>
                </div>
                <div class="glass-panel contact-panel">
                    <div class="panel-icon">📱</div>
                    <div class="panel-content">
                        <div class="panel-label">Phone</div>
                        <div class="panel-value">{{phone}}</div>
                    </div>
                </div>
                <div class="glass-panel contact-panel">
                    <div class="panel-icon">🌐</div>
                    <div class="panel-content">
                        <div class="panel-label">Website</div>
                        <div class="panel-value">{{website}}</div>
                    </div>
                </div>
            </div>
            <div class="glass-panel social-panel">
                <div class="social-links">
                    <a href="{{linkedin}}" class="glass-button">LinkedIn</a>
                    <a href="{{twitter}}" class="glass-button">Twitter</a>
                    <a href="{{github}}" class="glass-button">GitHub</a>
                </div>
            </div>
        </div>
    </div>',
    css_styles = '
    .glass {
        background: linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05));
        backdrop-filter: blur(20px);
        max-width: 400px;
        margin: 0 auto;
        border-radius: 24px;
        overflow: hidden;
        font-family: "SF Pro Display", -apple-system, sans-serif;
        position: relative;
        border: 1px solid rgba(255,255,255,0.2);
        box-shadow: 0 20px 40px rgba(0,0,0,0.1);
    }
    .glass .background-blur {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(45deg, #667eea, #764ba2, #f093fb, #f5576c);
        background-size: 400% 400%;
        animation: gradientMove 15s ease infinite;
        z-index: -1;
    }
    @keyframes gradientMove {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
    }
    .glass .card-content {
        padding: 2rem;
        position: relative;
        z-index: 1;
    }
    .glass .glass-panel {
        background: rgba(255,255,255,0.15);
        backdrop-filter: blur(10px);
        border-radius: 16px;
        border: 1px solid rgba(255,255,255,0.2);
        margin-bottom: 1rem;
    }
    .glass .main-panel {
        padding: 2rem;
        text-align: center;
        margin-bottom: 1.5rem;
    }
    .glass .avatar-container {
        position: relative;
        display: inline-block;
        margin-bottom: 1.5rem;
    }
    .glass .avatar {
        width: 80px;
        height: 80px;
        background: rgba(255,255,255,0.2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 2rem;
        font-weight: bold;
        color: white;
        backdrop-filter: blur(10px);
    }
    .glass .status-ring {
        position: absolute;
        top: -4px;
        left: -4px;
        right: -4px;
        bottom: -4px;
        border: 2px solid rgba(255,255,255,0.5);
        border-radius: 50%;
        border-top-color: transparent;
        animation: spin 3s linear infinite;
    }
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    .glass .name {
        font-size: 1.8rem;
        font-weight: 700;
        color: white;
        margin: 0 0 0.5rem 0;
        text-shadow: 0 2px 20px rgba(0,0,0,0.3);
    }
    .glass .title {
        font-size: 1.1rem;
        color: rgba(255,255,255,0.9);
        margin: 0 0 0.25rem 0;
        font-weight: 500;
    }
    .glass .company {
        font-size: 1rem;
        color: rgba(255,255,255,0.7);
        margin: 0;
        font-weight: 400;
    }
    .glass .contact-panels {
        display: grid;
        gap: 0.75rem;
        margin-bottom: 1.5rem;
    }
    .glass .contact-panel {
        display: flex;
        align-items: center;
        padding: 1rem;
    }
    .glass .panel-icon {
        font-size: 1.5rem;
        margin-right: 1rem;
        opacity: 0.8;
    }
    .glass .panel-content {
        flex: 1;
    }
    .glass .panel-label {
        font-size: 0.8rem;
        color: rgba(255,255,255,0.7);
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 0.25rem;
    }
    .glass .panel-value {
        font-size: 1rem;
        color: white;
        font-weight: 500;
    }
    .glass .social-panel {
        padding: 1.5rem;
    }
    .glass .social-links {
        display: flex;
        gap: 1rem;
        justify-content: center;
    }
    .glass .glass-button {
        padding: 0.75rem 1.5rem;
        background: rgba(255,255,255,0.1);
        color: white;
        text-decoration: none;
        border-radius: 12px;
        font-size: 0.9rem;
        font-weight: 500;
        transition: all 0.3s;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.2);
    }
    .glass .glass-button:hover {
        background: rgba(255,255,255,0.2);
        transform: translateY(-2px);
    }'
WHERE name = 'Glass Morphism';

-- 6. Classic Template
UPDATE templates SET 
    html_structure = '
    <div class="card classic">
        <div class="card-border">
            <div class="card-content">
                <div class="header-section">
                    <div class="logo-area">{{companyLogo}}</div>
                    <div class="name-area">
                        <h1 class="name">{{name}}</h1>
                        <div class="title-line">
                            <span class="title">{{title}}</span>
                            <span class="separator">•</span>
                            <span class="company">{{company}}</span>
                        </div>
                    </div>
                </div>
                <div class="divider"></div>
                <div class="contact-section">
                    <div class="contact-row">
                        <div class="contact-group">
                            <span class="label">Phone:</span>
                            <span class="value">{{phone}}</span>
                        </div>
                        <div class="contact-group">
                            <span class="label">Email:</span>
                            <span class="value">{{email}}</span>
                        </div>
                    </div>
                    <div class="contact-row">
                        <div class="contact-group full-width">
                            <span class="label">Website:</span>
                            <span class="value">{{website}}</span>
                        </div>
                    </div>
                    <div class="contact-row">
                        <div class="contact-group full-width">
                            <span class="label">Address:</span>
                            <span class="value">{{address}}</span>
                        </div>
                    </div>
                </div>
                <div class="footer-section">
                    <div class="social-links">
                        <span class="social-label">Connect with me:</span>
                        <a href="{{linkedin}}" class="social-link">LinkedIn</a>
                        <a href="{{twitter}}" class="social-link">Twitter</a>
                    </div>
                </div>
            </div>
        </div>
    </div>',
    css_styles = '
    .classic {
        background: #ffffff;
        max-width: 450px;
        margin: 0 auto;
        font-family: "Times New Roman", serif;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .classic .card-border {
        border: 3px solid #2c3e50;
        margin: 1rem;
        border-radius: 4px;
    }
    .classic .card-content {
        padding: 2rem;
        background: #fefefe;
    }
    .classic .header-section {
        display: flex;
        align-items: flex-start;
        margin-bottom: 1.5rem;
        gap: 1.5rem;
    }
    .classic .logo-area {
        width: 60px;
        height: 60px;
        background: #2c3e50;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        font-weight: bold;
        flex-shrink: 0;
    }
    .classic .name-area {
        flex: 1;
    }
    .classic .name {
        font-size: 1.8rem;
        font-weight: bold;
        color: #2c3e50;
        margin: 0 0 0.5rem 0;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    .classic .title-line {
        font-size: 1rem;
        color: #7f8c8d;
        font-style: italic;
    }
    .classic .separator {
        margin: 0 0.5rem;
    }
    .classic .divider {
        height: 2px;
        background: linear-gradient(to right, #2c3e50, #bdc3c7, #2c3e50);
        margin: 1.5rem 0;
    }
    .classic .contact-section {
        margin-bottom: 1.5rem;
    }
    .classic .contact-row {
        display: flex;
        gap: 2rem;
        margin-bottom: 0.75rem;
    }
    .classic .contact-group {
        flex: 1;
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
    }
    .classic .contact-group.full-width {
        flex-basis: 100%;
    }
    .classic .label {
        font-weight: bold;
        color: #2c3e50;
        font-size: 0.9rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        min-width: fit-content;
    }
    .classic .value {
        color: #34495e;
        font-size: 0.9rem;
        word-break: break-all;
    }
    .classic .footer-section {
        border-top: 1px solid #ecf0f1;
        padding-top: 1rem;
        text-align: center;
    }
    .classic .social-label {
        display: block;
        font-size: 0.85rem;
        color: #7f8c8d;
        margin-bottom: 0.5rem;
        font-style: italic;
    }
    .classic .social-links {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
    }
    .classic .social-link {
        color: #3498db;
        text-decoration: none;
        font-size: 0.9rem;
        margin: 0 1rem;
        transition: color 0.3s;
    }
    .classic .social-link:hover {
        color: #2980b9;
        text-decoration: underline;
    }'
WHERE name = 'Classic';

-- 7. Tech Template
UPDATE templates SET 
    html_structure = '
    <div class="card tech">
        <div class="code-background"></div>
        <div class="card-content">
            <div class="terminal-window">
                <div class="window-header">
                    <div class="window-controls">
                        <span class="control close"></span>
                        <span class="control minimize"></span>
                        <span class="control maximize"></span>
                    </div>
                    <div class="window-title">~/business-card</div>
                </div>
                <div class="terminal-content">
                    <div class="code-block">
                        <div class="line">
                            <span class="keyword">const</span> 
                            <span class="variable">person</span> 
                            <span class="operator">=</span> 
                            <span class="bracket">{</span>
                        </div>
                        <div class="line indent">
                            <span class="property">name</span><span class="operator">:</span> 
                            <span class="string">"{{name}}"</span><span class="punctuation">,</span>
                        </div>
                        <div class="line indent">
                            <span class="property">role</span><span class="operator">:</span> 
                            <span class="string">"{{title}}"</span><span class="punctuation">,</span>
                        </div>
                        <div class="line indent">
                            <span class="property">company</span><span class="operator">:</span> 
                            <span class="string">"{{company}}"</span><span class="punctuation">,</span>
                        </div>
                        <div class="line indent">
                            <span class="property">contact</span><span class="operator">:</span> 
                            <span class="bracket">{</span>
                        </div>
                        <div class="line double-indent">
                            <span class="property">email</span><span class="operator">:</span> 
                            <span class="string">"{{email}}"</span><span class="punctuation">,</span>
                        </div>
                        <div class="line double-indent">
                            <span class="property">phone</span><span class="operator">:</span> 
                            <span class="string">"{{phone}}"</span><span class="punctuation">,</span>
                        </div>
                        <div class="line double-indent">
                            <span class="property">website</span><span class="operator">:</span> 
                            <span class="string">"{{website}}"</span>
                        </div>
                        <div class="line indent">
                            <span class="bracket">}</span><span class="punctuation">,</span>
                        </div>
                        <div class="line indent">
                            <span class="property">social</span><span class="operator">:</span> 
                            <span class="bracket">[</span>
                        </div>
                        <div class="line double-indent">
                            <span class="string">"{{linkedin}}"</span><span class="punctuation">,</span>
                        </div>
                        <div class="line double-indent">
                            <span class="string">"{{github}}"</span><span class="punctuation">,</span>
                        </div>
                        <div class="line double-indent">
                            <span class="string">"{{twitter}}"</span>
                        </div>
                        <div class="line indent">
                            <span class="bracket">]</span>
                        </div>
                        <div class="line">
                            <span class="bracket">}</span><span class="punctuation">;</span>
                        </div>
                    </div>
                    <div class="cursor-line">
                        <span class="prompt">></span>
                        <span class="cursor">_</span>
                    </div>
                </div>
            </div>
        </div>
    </div>',
    css_styles = '
    .tech {
        background: #0d1117;
        color: #c9d1d9;
        max-width: 480px;
        margin: 0 auto;
        border-radius: 12px;
        overflow: hidden;
        font-family: "Fira Code", "Cascadia Code", monospace;
        position: relative;
        border: 1px solid #21262d;
        box-shadow: 0 16px 32px rgba(0,0,0,0.4);
    }
    .tech .code-background {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: url("data:image/svg+xml,%3Csvg xmlns='\''http://www.w3.org/2000/svg'\'' width='\''100'\'' height='\''100'\'' viewBox='\''0 0 100 100'\''%3E%3Ctext x='\''10'\'' y='\''20'\'' font-family='\''monospace'\'' font-size='\''12'\'' fill='\''%23161b22'\''%3E01101001%3C/text%3E%3Ctext x='\''10'\'' y='\''40'\'' font-family='\''monospace'\'' font-size='\''12'\'' fill='\''%23161b22'\''%3E11010110%3C/text%3E%3Ctext x='\''10'\'' y='\''60'\'' font-family='\''monospace'\'' font-size='\''12'\'' fill='\''%23161b22'\''%3E10110100%3C/text%3E%3Ctext x='\''10'\'' y='\''80'\'' font-family='\''monospace'\'' font-size='\''12'\'' fill='\''%23161b22'\''%3E01001011%3C/text%3E%3C/svg%3E");
        opacity: 0.3;
    }
    .tech .card-content {
        position: relative;
        z-index: 1;
        padding: 1.5rem;
    }
    .tech .terminal-window {
        background: #161b22;
        border-radius: 8px;
        border: 1px solid #30363d;
        overflow: hidden;
    }
    .tech .window-header {
        background: #21262d;
        padding: 0.75rem 1rem;
        display: flex;
        align-items: center;
        border-bottom: 1px solid #30363d;
    }
    .tech .window-controls {
        display: flex;
        gap: 0.5rem;
    }
    .tech .control {
        width: 12px;
        height: 12px;
        border-radius: 50%;
    }
    .tech .control.close { background: #ff5f57; }
    .tech .control.minimize { background: #febc2e; }
    .tech .control.maximize { background: #28ca42; }
    .tech .window-title {
        margin-left: auto;
        font-size: 0.85rem;
        color: #7d8590;
    }
    .tech .terminal-content {
        padding: 1.5rem;
        font-size: 0.9rem;
        line-height: 1.6;
    }
    .tech .line {
        margin-bottom: 0.2rem;
    }
    .tech .indent {
        margin-left: 2rem;
    }
    .tech .double-indent {
        margin-left: 4rem;
    }
    .tech .keyword {
        color: #ff7b72;
        font-weight: 500;
    }
    .tech .variable {
        color: #ffa657;
    }
    .tech .property {
        color: #79c0ff;
    }
    .tech .string {
        color: #a5d6ff;
    }
    .tech .operator {
        color: #ff7b72;
    }
    .tech .bracket {
        color: #c9d1d9;
    }
    .tech .punctuation {
        color: #c9d1d9;
    }
    .tech .cursor-line {
        margin-top: 1rem;
        display: flex;
        align-items: center;
    }
    .tech .prompt {
        color: #58a6ff;
        margin-right: 0.5rem;
    }
    .tech .cursor {
        color: #58a6ff;
        animation: blink 1s infinite;
    }
    @keyframes blink {
        0%, 50% { opacity: 1; }
        51%, 100% { opacity: 0; }
    }'
WHERE name = 'Tech';

-- 8. Nature Template
UPDATE templates SET 
    html_structure = '
    <div class="card nature">
        <div class="nature-background">
            <div class="leaf leaf1">🍃</div>
            <div class="leaf leaf2">🌿</div>
            <div class="leaf leaf3">🍃</div>
        </div>
        <div class="card-content">
            <div class="profile-section">
                <div class="profile-circle">
                    <div class="inner-circle">
                        <div class="initials">{{initials}}</div>
                    </div>
                </div>
                <h1 class="name">{{name}}</h1>
                <p class="title">{{title}}</p>
                <div class="nature-divider">
                    <span class="flower">🌸</span>
                </div>
            </div>
            <div class="info-garden">
                <div class="info-plant">
                    <div class="plant-icon">🌱</div>
                    <div class="plant-info">
                        <div class="plant-label">Reach me</div>
                        <div class="plant-value">{{email}}</div>
                    </div>
                </div>
                <div class="info-plant">
                    <div class="plant-icon">🌻</div>
                    <div class="plant-info">
                        <div class="plant-label">Call me</div>
                        <div class="plant-value">{{phone}}</div>
                    </div>
                </div>
                <div class="info-plant">
                    <div class="plant-icon">🌺</div>
                    <div class="plant-info">
                        <div class="plant-label">Visit me</div>
                        <div class="plant-value">{{website}}</div>
                    </div>
                </div>
            </div>
            <div class="social-garden">
                <div class="garden-label">Let''s grow together</div>
                <div class="social-flowers">
                    <a href="{{linkedin}}" class="flower-link">
                        <span class="flower-emoji">🌷</span>
                        <span class="flower-text">LinkedIn</span>
                    </a>
                    <a href="{{twitter}}" class="flower-link">
                        <span class="flower-emoji">🌹</span>
                        <span class="flower-text">Twitter</span>
                    </a>
                    <a href="{{instagram}}" class="flower-link">
                        <span class="flower-emoji">🌺</span>
                        <span class="flower-text">Instagram</span>
                    </a>
                </div>
            </div>
        </div>
    </div>',
    css_styles = '
    .nature {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 25%, #84fab0 50%, #8fd3f4 100%);
        max-width: 400px;
        margin: 0 auto;
        border-radius: 25px;
        overflow: hidden;
        font-family: "Comfortaa", sans-serif;
        position: relative;
        box-shadow: 0 20px 40px rgba(0,0,0,0.15);
    }
    .nature .nature-background {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        overflow: hidden;
    }
    .nature .leaf {
        position: absolute;
        font-size: 2rem;
        opacity: 0.2;
        animation: float 6s ease-in-out infinite;
    }
    .nature .leaf1 {
        top: 10%;
        left: 10%;
        animation-delay: 0s;
    }
    .nature .leaf2 {
        top: 30%;
        right: 15%;
        animation-delay: 2s;
    }
    .nature .leaf3 {
        bottom: 20%;
        left: 20%;
        animation-delay: 4s;
    }
    @keyframes float {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-10px) rotate(5deg); }
    }
    .nature .card-content {
        position: relative;
        z-index: 1;
        padding: 2.5rem 2rem;
        color: #2d3436;
    }
    .nature .profile-section {
        text-align: center;
        margin-bottom: 2rem;
    }
    .nature .profile-circle {
        width: 100px;
        height: 100px;
        background: rgba(255,255,255,0.3);
        border-radius: 50%;
        margin: 0 auto 1.5rem auto;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
        border: 3px solid rgba(255,255,255,0.5);
    }
    .nature .inner-circle {
        width: 70px;
        height: 70px;
        background: rgba(255,255,255,0.4);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(5px);
    }
    .nature .initials {
        font-size: 1.5rem;
        font-weight: bold;
        color: #2d3436;
    }
    .nature .name {
        font-size: 1.8rem;
        font-weight: 700;
        color: #2d3436;
        margin: 0 0 0.5rem 0;
        text-shadow: 0 2px 10px rgba(255,255,255,0.5);
    }
    .nature .title {
        font-size: 1.1rem;
        color: #636e72;
        margin: 0;
        font-weight: 500;
    }
    .nature .nature-divider {
        margin: 1.5rem 0;
    }
    .nature .flower {
        font-size: 1.5rem;
    }
    .nature .info-garden {
        margin-bottom: 2rem;
    }
    .nature .info-plant {
        display: flex;
        align-items: center;
        background: rgba(255,255,255,0.2);
        margin-bottom: 1rem;
        padding: 1rem;
        border-radius: 15px;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.3);
    }
    .nature .plant-icon {
        font-size: 1.5rem;
        margin-right: 1rem;
    }
    .nature .plant-info {
        flex: 1;
    }
    .nature .plant-label {
        font-size: 0.8rem;
        color: #636e72;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 0.25rem;
        font-weight: 600;
    }
    .nature .plant-value {
        font-size: 1rem;
        color: #2d3436;
        font-weight: 500;
    }
    .nature .social-garden {
        text-align: center;
    }
    .nature .garden-label {
        font-size: 0.9rem;
        color: #636e72;
        margin-bottom: 1rem;
        font-style: italic;
    }
    .nature .social-flowers {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
    }
    .nature .flower-link {
        display: flex;
        flex-direction: column;
        align-items: center;
        background: rgba(255,255,255,0.2);
        padding: 1rem;
        border-radius: 12px;
        text-decoration: none;
        color: #2d3436;
        transition: all 0.3s;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.3);
        min-width: 70px;
    }
    .nature .flower-link:hover {
        background: rgba(255,255,255,0.3);
        transform: translateY(-3px);
    }
    .nature .flower-emoji {
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
    }
    .nature .flower-text {
        font-size: 0.8rem;
        font-weight: 600;
    }'
WHERE name = 'Nature';