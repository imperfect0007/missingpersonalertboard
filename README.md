# Missing Person Alert Board

A comprehensive web application built with Next.js, Supabase, and TailwindCSS to help communities find missing persons through crowdsourced alerts and sightings.

## Features

### 🔐 Authentication & Authorization
- User registration and login with Supabase Auth
- Role-based access control (family, NGO, police, general public)
- Only authorized roles can post missing person reports

### 📝 Missing Person Reports
- Comprehensive form with personal details, photos, and descriptions
- Interactive map integration for last seen location
- Image compression (300KB max) before upload to Supabase Storage
- Automatic community alerts to nearby users

### 🗺️ Interactive Dashboard
- Map view showing all missing person locations
- Card-based list view with filtering capabilities
- Search by name, description, or location
- Filter by gender, age range, and status

### 👁️ Sighting Reports
- Community members can report sightings
- Location-based reporting with map picker
- Photo upload for sighting evidence
- Automatic email notifications to families

### 🚨 Alert System
- Automated email alerts to users within 10km of last seen location
- Real-time notifications for new missing person reports
- Sighting alerts sent directly to family members

### 📧 Email Notifications
- Professional email templates using Resend API
- Missing person alerts to nearby community members
- Sighting notifications to family contacts
- Configurable notification preferences

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS
- **UI Components**: Radix UI + shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Maps**: Leaflet.js with OpenStreetMap
- **Image Processing**: browser-image-compression
- **Email**: Resend API
- **Styling**: TailwindCSS with custom design system

## Database Schema

### Tables

#### `profiles`
- User information and role management
- Links to Supabase Auth users

#### `missing_persons`
- Complete missing person records
- Geographic coordinates for mapping
- Photo URLs from Supabase Storage

#### `sightings`
- Community-reported sightings
- Location and description data
- Optional photo evidence

#### `alerts`
- Notification tracking
- Distance-based alert system
- Read/unread status

## Quick Start

### 1. Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Resend account (for emails)

### 2. Installation

```bash
# Clone the repository
git clone <repository-url>
cd missing-person-alert-board

# Install dependencies
npm install

# Copy environment variables
cp env.example .env.local
```

### 3. Environment Setup

Edit `.env.local` with your credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Email Service (Resend)
RESEND_API_KEY=your_resend_api_key

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Database Setup

1. Create a new Supabase project
2. Run the SQL schema from `lib/database.sql` in the Supabase SQL editor
3. Enable Row Level Security (RLS) policies
4. Create the `missing-persons` storage bucket

### 5. Run the Application

```bash
# Development server
npm run dev

# Production build
npm run build
npm start
```

Visit `http://localhost:3000` to see the application.

## Configuration

### Supabase Setup

1. **Create Project**: Set up a new Supabase project
2. **Database**: Execute the SQL schema from `lib/database.sql`
3. **Storage**: Create a public bucket named `missing-persons`
4. **Authentication**: Configure email auth and any additional providers
5. **RLS Policies**: Ensure Row Level Security is enabled

### Email Configuration

1. **Resend Account**: Sign up at [resend.com](https://resend.com)
2. **API Key**: Generate and add to environment variables
3. **Domain**: Configure your sending domain (optional for development)

### Image Compression Settings

Images are automatically compressed with these settings:
- Maximum size: 300KB
- Maximum dimensions: 800px
- Quality: 70%
- Supported formats: JPEG, PNG, WebP

## Usage

### For Families/NGOs/Police
1. Register with appropriate role
2. Submit missing person reports with photos and location data
3. Receive sighting notifications via email
4. Monitor dashboard for updates

### For Community Members
1. Register as general public
2. Browse missing person alerts on dashboard
3. Report sightings with location and photos
4. Receive local missing person alerts

## API Structure

### Missing Persons
- `GET /api/missing-persons` - List all missing persons
- `POST /api/missing-persons` - Create new report (authorized roles only)
- `PUT /api/missing-persons/[id]` - Update report (reporter only)

### Sightings
- `GET /api/sightings/[id]` - Get sightings for missing person
- `POST /api/sightings` - Report new sighting

### Alerts
- `GET /api/alerts` - Get user's alerts
- `PUT /api/alerts/[id]/read` - Mark alert as read

## Security Features

- Row Level Security (RLS) on all database tables
- Role-based access control
- Image upload restrictions and validation
- Input sanitization and validation
- Secure authentication flows

## Performance Optimizations

- Image compression before upload
- Lazy loading of map components
- Efficient database queries with proper indexing
- Responsive design for all device sizes
- Optimized bundle sizes

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on push

### Other Platforms
- Netlify
- AWS Amplify
- Digital Ocean App Platform

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the database schema

## Roadmap

- [ ] Mobile app (React Native)
- [ ] SMS notifications
- [ ] Advanced search and filtering
- [ ] Multi-language support
- [ ] Integration with official missing person databases
- [ ] AI-powered photo matching
- [ ] Social media integration
