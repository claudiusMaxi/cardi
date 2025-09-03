const bcrypt = require('bcrypt');
const db = require('../backend/src/database/db');

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // Create default organization if not exists
    const orgQuery = `
      INSERT INTO organizations (name, settings)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
      RETURNING id
    `;
    
    let orgResult = await db.query(orgQuery, [
      'Default Organization',
      JSON.stringify({
        allowUserRegistration: true,
        defaultUserRole: 'user',
        maxCardsPerUser: 10,
      })
    ]);

    // Get organization ID
    if (orgResult.rows.length === 0) {
      orgResult = await db.query('SELECT id FROM organizations ORDER BY created_at LIMIT 1');
    }
    const organizationId = orgResult.rows[0].id;

    // Create demo users
    const users = [
      {
        email: 'admin@example.com',
        password: 'password123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'super_admin'
      },
      {
        email: 'manager@example.com',
        password: 'password123',
        firstName: 'Manager',
        lastName: 'User',
        role: 'org_admin'
      },
      {
        email: 'user@example.com',
        password: 'password123',
        firstName: 'Regular',
        lastName: 'User',
        role: 'user'
      },
      {
        email: 'john.doe@techcorp.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user'
      },
      {
        email: 'jane.smith@designco.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'user'
      }
    ];

    console.log('Creating demo users...');
    const createdUsers = [];

    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.password, 12);
      
      const userQuery = `
        INSERT INTO users (email, password_hash, first_name, last_name, role, organization_id, gdpr_consent, gdpr_consent_date)
        VALUES ($1, $2, $3, $4, $5, $6, true, NOW())
        ON CONFLICT (email) DO UPDATE SET
          role = EXCLUDED.role,
          updated_at = NOW()
        RETURNING *
      `;
      
      const result = await db.query(userQuery, [
        user.email,
        passwordHash,
        user.firstName,
        user.lastName,
        user.role,
        organizationId
      ]);
      
      createdUsers.push(result.rows[0]);
      console.log(`Created user: ${user.email} (${user.role})`);
    }

    // Get template IDs
    const templatesResult = await db.query('SELECT id, name FROM templates WHERE is_active = true');
    const templates = templatesResult.rows;

    // Create demo business cards
    console.log('Creating demo business cards...');
    
    const demoCards = [
      {
        userEmail: 'john.doe@techcorp.com',
        templateName: 'Tech',
        title: 'John Doe - Senior Developer',
        data: {
          name: 'John Doe',
          title: 'Senior Full Stack Developer',
          company: 'TechCorp Solutions',
          email: 'john.doe@techcorp.com',
          phone: '+1 (555) 123-4567',
          website: 'https://johndoe.dev',
          linkedin: 'https://linkedin.com/in/johndoe',
          github: 'https://github.com/johndoe',
          twitter: 'https://twitter.com/johndoe',
          address: 'San Francisco, CA'
        }
      },
      {
        userEmail: 'jane.smith@designco.com',
        templateName: 'Creative',
        title: 'Jane Smith - UX Designer',
        data: {
          name: 'Jane Smith',
          title: 'Senior UX/UI Designer',
          company: 'DesignCo Studio',
          email: 'jane.smith@designco.com',
          phone: '+1 (555) 987-6543',
          website: 'https://janesmith.design',
          linkedin: 'https://linkedin.com/in/janesmith',
          behance: 'https://behance.net/janesmith',
          instagram: 'https://instagram.com/janesmith_design',
          tagline: 'Creating beautiful user experiences'
        }
      },
      {
        userEmail: 'user@example.com',
        templateName: 'Minimalist',
        title: 'Regular User - Business Card',
        data: {
          name: 'Regular User',
          title: 'Business Professional',
          company: 'Example Corp',
          email: 'user@example.com',
          phone: '+1 (555) 555-5555',
          website: 'https://example.com',
          linkedin: 'https://linkedin.com/in/regularuser'
        }
      }
    ];

    for (const cardData of demoCards) {
      const user = createdUsers.find(u => u.email === cardData.userEmail);
      const template = templates.find(t => t.name === cardData.templateName);
      
      if (user && template) {
        // Generate unique slug
        const baseSlug = cardData.title.toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        
        let slug = baseSlug;
        let counter = 1;
        
        while (true) {
          const existing = await db.query('SELECT id FROM business_cards WHERE slug = $1', [slug]);
          if (existing.rows.length === 0) break;
          slug = `${baseSlug}-${counter}`;
          counter++;
        }

        const cardQuery = `
          INSERT INTO business_cards (user_id, template_id, slug, title, data, is_public, analytics_enabled)
          VALUES ($1, $2, $3, $4, $5, true, true)
          ON CONFLICT DO NOTHING
          RETURNING slug
        `;
        
        const result = await db.query(cardQuery, [
          user.id,
          template.id,
          slug,
          cardData.title,
          JSON.stringify(cardData.data)
        ]);
        
        if (result.rows.length > 0) {
          console.log(`Created card: ${result.rows[0].slug} for ${user.email}`);
        }
      }
    }

    // Create some demo analytics data
    console.log('Creating demo analytics data...');
    
    const cardsResult = await db.query('SELECT id FROM business_cards WHERE analytics_enabled = true');
    
    for (const card of cardsResult.rows) {
      // Generate random analytics data for the last 30 days
      const now = new Date();
      
      for (let i = 0; i < 30; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        
        // Random number of views per day (0-20)
        const viewsCount = Math.floor(Math.random() * 21);
        
        for (let j = 0; j < viewsCount; j++) {
          const analyticsQuery = `
            INSERT INTO card_analytics (card_id, visitor_ip, user_agent, referrer, visited_at)
            VALUES ($1, $2, $3, $4, $5)
          `;
          
          const randomIp = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
          const userAgents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
            'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X)',
            'Mozilla/5.0 (Android 11; Mobile; rv:68.0) Gecko/68.0'
          ];
          const referrers = [
            'https://google.com',
            'https://linkedin.com',
            'https://twitter.com',
            null,
            'https://facebook.com'
          ];
          
          const visitTime = new Date(date);
          visitTime.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));
          
          await db.query(analyticsQuery, [
            card.id,
            randomIp,
            userAgents[Math.floor(Math.random() * userAgents.length)],
            referrers[Math.floor(Math.random() * referrers.length)],
            visitTime
          ]);
        }
      }
    }

    console.log('Database seeding completed successfully!');
    console.log('\n=== DEMO ACCOUNTS ===');
    console.log('Super Admin: admin@example.com / password123');
    console.log('Org Admin: manager@example.com / password123');
    console.log('Regular User: user@example.com / password123');
    console.log('John Doe: john.doe@techcorp.com / password123');
    console.log('Jane Smith: jane.smith@designco.com / password123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await db.pool.end();
  }
}

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };