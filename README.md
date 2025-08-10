# HRMS Portal - Induct IP Associates

A comprehensive Human Resource Management System (HRMS) web application designed specifically for Induct IP Pvt Ltd, focusing on attendance tracking and leave management with company branding integration.

## 🏢 About Induct IP Associates

This HRMS portal is built for Induct IP Associates, featuring:
- Company branding with navy blue and red color scheme
- Professional interface design
- Role-based access control for administrators and employees

## ✨ Features

### 📊 Admin Dashboard
- Employee management with CRUD operations
- Attendance oversight and monitoring
- Leave application approval workflow
- Comprehensive reporting and analytics
- Department management
- System-wide notifications

### 👤 Employee Dashboard  
- Personal attendance tracking with check-in/check-out
- Leave application submission
- Personal profile management
- Attendance history and statistics
- Leave balance tracking
- Real-time status updates

### 🔐 Authentication & Security
- Dual authentication system (Replit Auth + Custom Login)
- Role-based access control
- Secure session management with PostgreSQL
- Password hashing with bcrypt
- Protected routes and API endpoints

### 📱 User Experience
- Responsive design for mobile and desktop
- Dark/Light mode toggle
- Modern UI with Shadcn/ui components
- Real-time updates and notifications
- Intuitive navigation and user workflows

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Shadcn/ui** component library
- **Wouter** for client-side routing
- **TanStack React Query** for state management
- **React Hook Form** with Zod validation
- **Vite** for build tooling

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** with Drizzle ORM
- **Passport.js** for authentication
- **Express Session** for session management
- **bcrypt** for password hashing
- **Replit Auth** integration

### Database Schema
- Users with role-based permissions
- Departments and organizational structure
- Attendance records with status tracking
- Leave applications and balances
- Session storage for authentication

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/hrms-induct-ip.git
   cd hrms-induct-ip
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file with:
   ```env
   DATABASE_URL=your_postgresql_connection_string
   SESSION_SECRET=your_session_secret
   REPL_ID=your_replit_id (if using Replit Auth)
   ISSUER_URL=https://replit.com/oidc (if using Replit Auth)
   REPLIT_DOMAINS=your-domain.com
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Open your browser and navigate to `http://localhost:5000`
   - Admin login: Create admin user through the application
   - Employee login: Register through the employee interface

## 📁 Project Structure

```
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Application pages/routes
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utility functions and configurations
├── server/                # Express.js backend
│   ├── db.ts             # Database configuration
│   ├── routes.ts         # API route definitions
│   ├── storage.ts        # Database operations
│   ├── replitAuth.ts     # Authentication setup
│   └── index.ts          # Server entry point
├── shared/               # Shared types and schemas
│   └── schema.ts         # Database schema definitions
└── package.json          # Project dependencies and scripts
```

## 🔧 Available Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes
- `npm run db:generate` - Generate migration files
- `npm start` - Start production server

## 🎨 Design System

The application uses a custom design system based on Induct IP Associates branding:

### Color Scheme
- **Primary**: Navy Blue (#1e3a8a)
- **Secondary**: Red (#dc2626)
- **Background**: Clean whites and grays
- **Text**: Professional dark tones

### Typography
- Clean, professional fonts
- Consistent spacing and sizing
- Accessible contrast ratios

## 📊 Key Workflows

### Employee Attendance Process
1. Employee logs into dashboard
2. Clicks check-in button to start workday
3. System records timestamp and calculates status
4. Employee can check-out at end of day
5. Attendance history is automatically maintained

### Leave Application Process
1. Employee submits leave request with dates and reason
2. Request appears in admin dashboard for approval
3. Admin reviews and approves/rejects application
4. Employee receives notification of decision
5. Leave balance is automatically updated

### Admin Management
1. Admin can add/edit/remove employees
2. Monitor real-time attendance across organization
3. Generate comprehensive reports
4. Manage department structures
5. Configure system settings

## 🔐 Security Features

- **Role-based Access Control**: Admins and employees have different permissions
- **Secure Authentication**: Multiple authentication methods supported
- **Session Management**: Persistent, secure user sessions
- **Data Protection**: Input validation and sanitization
- **Route Protection**: Protected API endpoints and frontend routes

## 📈 Future Enhancements

- [ ] Email notifications for leave approvals
- [ ] Mobile app development
- [ ] Advanced reporting with data visualization
- [ ] Integration with payroll systems
- [ ] Multi-language support
- [ ] Advanced leave types and policies
- [ ] Performance review modules
- [ ] Document management system

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software developed for Induct IP Associates. All rights reserved.

## 📞 Support

For support and questions:
- Create an issue in this repository
- Contact the development team
- Refer to the documentation in `/docs`

## 🙏 Acknowledgments

- Built with modern web technologies for optimal performance
- Designed with user experience and accessibility in mind
- Developed specifically for Induct IP Associates requirements

---

**Induct IP Associates HRMS Portal** - Streamlining workforce management with modern technology.