# 🕌 HIJRAHJOBS - Islamic-Friendly Job Board

**Connecting Muslim professionals with Islamic-friendly workplaces worldwide**

---

## 🎯 PROJECT STATUS

### ✅ COMPLETED (Phases 1-9)
- ✅ Full mobile-first frontend UI
- ✅ Home screen with Islamic branding
- ✅ Authentication screens (Login/Signup)
- ✅ Job Seeker profile system
- ✅ Employer profile system
- ✅ Job posting interface
- ✅ Job browsing with filters
- ✅ Job Seeker dashboard
- ✅ Employer dashboard
- ✅ Hijrah resources hub

### ⏳ IN PROGRESS (Phase 10)
- ⏳ Supabase backend integration (50% complete)
  - ✅ Client configured
  - ✅ Database schema designed
  - ⏳ Needs: Run SQL schema in Supabase dashboard

### 📋 TODO (Phases 11-12)
- Testing & mobile polish
- Deploy to Vercel

---

## 🚀 QUICK START

### Development Server
```bash
cd "hijrahjobs"
npm install
npm run dev
```

Visit: http://localhost:5173

### First Time Setup
1. Copy `.env.example` to `.env` (already done)
2. Add your Supabase credentials (already done)
3. **Run database schema** - See `SUPABASE-SETUP.md`

---

## 📁 PROJECT STRUCTURE

```
hijrahjobs/
├── src/
│   ├── components/        # Reusable UI components
│   ├── screens/           # Page components
│   │   ├── profile/       # Job seeker profiles
│   │   ├── employer/      # Employer profiles & dashboard
│   │   ├── jobs/          # Job listing, detail, posting
│   │   ├── dashboard/     # Job seeker dashboard
│   │   └── resources/     # Hijrah resources
│   ├── layouts/           # Layout wrappers
│   ├── lib/               # Supabase & auth utilities
│   └── data/              # Dummy data (Phase 1-9)
├── supabase-schema.sql    # Database schema
├── SUPABASE-SETUP.md     # Backend setup guide
└── BACKEND-STATUS.md     # Current backend status
```

---

## 🔧 TECH STACK

- **Frontend:** Vite + React + TypeScript
- **Styling:** TailwindCSS (mobile-first)
- **Backend:** Supabase (Auth, Database, Storage)
- **Deployment:** Vercel (planned)

---

## 🌟 KEY FEATURES

### For Job Seekers
- 🕌 Islamic workplace ratings (1-5 stars)
- ✈️ Visa sponsorship filtering
- 🧕 Hijab-friendly workplace indicators
- 🕌 Prayer facilities information
- 🍽️ Halal food availability
- 📊 Profile completeness tracking
- 💼 Application management
- 🔖 Save jobs for later

### For Employers
- 📝 Easy job posting
- 👥 Applicant management
- 📊 Application tracking
- ⭐ Status updates (Review/Shortlist/Reject/Hire)
- 📄 Resume downloads
- 🏢 Company branding

### Hijrah Resources
- 🌍 Country guides
- 💰 Cost of living info
- ✈️ Visa sponsorship guide
- 🎓 Islamic schools directory
- 👥 Expat communities

---

## 📖 SETUP GUIDES

- **Backend Setup:** See `SUPABASE-SETUP.md`
- **Backend Status:** See `BACKEND-STATUS.md`
- **Database Schema:** See `supabase-schema.sql`

---

## 🔐 ENVIRONMENT VARIABLES

Required in `.env`:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

✅ Already configured for this project

---

## 🎨 DESIGN SYSTEM

### Colors
- **Primary (Green):** `#22c55e` - Islamic theme
- **Gold:** `#f59e0b` - Employer accent
- **Neutral:** Tailwind gray scale

### Typography
- Mobile-first with large, readable text
- Clean spacing and friendly layouts
- Professional like Indeed/LinkedIn

---

## 📱 MOBILE-FIRST APPROACH

Every screen is designed for mobile FIRST, then enhanced for desktop:
- Large touch targets
- Hamburger menus
- Readable font sizes
- Optimized layouts

---

## 🔗 IMPORTANT LINKS

- **Supabase Dashboard:** https://supabase.com/dashboard/project/pkoqkadalpsjyztoxcip
- **Dev Server:** http://localhost:5173
- **Deployment:** (Coming in Phase 12)

---

## 📋 NEXT STEPS

1. **Complete Supabase Setup**
   - Run `supabase-schema.sql` in SQL Editor
   - Create storage buckets
   - Enable authentication

2. **Connect Screens**
   - Replace dummy data with real Supabase queries
   - Implement file uploads
   - Add email notifications

3. **Test & Polish**
   - Mobile device testing
   - Fix any responsive issues
   - Optimize performance

4. **Deploy**
   - Deploy to Vercel
   - Configure environment variables
   - Set up custom domain (optional)

---

## 🤝 BUILT WITH

This project strictly follows the specifications from:
- **08-HijrahJobs-Mohamed.pdf**
- Master Build Prompt requirements
- No extra features added
- Exact flows and fields as specified

---

## 📞 SUPPORT

Need help?
1. Check `SUPABASE-SETUP.md` for setup issues
2. Check `BACKEND-STATUS.md` for integration status
3. Review browser console for errors
4. Check Supabase dashboard logs

---

**Status:** ✅ Frontend Complete | ⏳ Backend 50% | 📋 Deployment Pending

Built with ❤️ for the Ummah 🕌
