# Testing Guide - Job Magnet

## 🚀 Quick Start

### Authentication Disabled for Testing
Authentication is automatically disabled in development mode. You can access all features without logging in.

```bash
# Start the server
npm run dev

# Open in browser
http://localhost:3003
```

### Test User
In development mode, a test user is automatically created:
- **Email**: test@example.com
- **ID**: test-user-001
- **Name**: Test User

## 📋 Testing Checklist

### Dashboard
- [ ] Visit `http://localhost:3003/dashboard`
- [ ] See welcome message
- [ ] View stats cards (should show 0 initially)
- [ ] View conversion funnel, status distribution, and charts
- [ ] "Add Application" button works

### Applications
- [ ] Visit `/applications`
- [ ] See empty state with "Add Application" button
- [ ] **Add Application**: Click "Add Application"
  - Fill in form (Company: "Google", Job Title: "Software Engineer")
  - Select status, work arrangement, etc.
  - Submit
  - Should see success toast
  - Redirect to applications list
- [ ] **View Application**: Click on a card to view details
- [ ] **Edit Application**: Click edit button
- [ ] **Delete Application**: Click delete, confirm
- [ ] **Filter**: Use filter dropdown to filter by status
- [ ] **View Toggle**: Switch between:
  - Cards view ✓
  - Kanban view (drag-drop between columns)
  - Timeline view (scroll through interviews)
  - Table view (placeholder)

### Documents
- [ ] Visit `/documents`
- [ ] See upload area with drag-drop
- [ ] **Upload**: Click "Upload Document" or drag-drop a file
  - Try different file types
  - Try exceeding size limit
- [ ] **Filter**: Switch between tabs (All, Resumes, Cover Letters, Other)
- [ ] **Download**: Click download button on a document
- [ ] **Delete**: Delete a document

### Calendar
- [ ] Visit `/calendar`
- [ ] See calendar with sample interviews
- [ ] **Schedule Interview**:
  - Click "Schedule Interview"
  - Select phone/video/in-person
  - Fill in date and time
  - Submit
- [ ] **View Details**: Click on an interview in calendar
- [ ] **List View**: Switch to list view tab

### Profile
- [ ] Visit `/profile`
- [ ] See profile form with fields:
  - Full Name, Email, Location, Phone
  - LinkedIn, Portfolio URLs
  - Bio
- [ ] **Edit Profile**: Change a field and save
- [ ] **Upload Avatar**: Click avatar upload

### Settings
- [ ] Visit `/settings`
- [ ] **Notification Settings**: Toggle options, save
- [ ] **Preferences**: Change theme, timezone, save
- [ ] **Privacy**: Toggle profile public, analytics, etc.

### AI Features
- [ ] Visit `/ai/resume`
  - **Analyze Match**: Paste resume and job description, analyze
  - **Optimize**: Get optimization suggestions
- [ ] Visit `/ai/cover-letter`
  - **Generate**: Fill form and generate cover letter
  - **Copy**: Copy to clipboard
  - **Download**: Download as file

### Landing Page
- [ ] Visit `http://localhost:3003`
- [ ] See hero section
- [ ] See features showcase
- [ ] Scroll through sections
- [ ] Click "Get Started Free" button
- [ ] Should navigate to sign-up (or stay on landing in test mode)

## 🎨 Mobile Testing

### Using Dev Tools:
1. Open DevTools (F12)
2. Click device toolbar icon (Ctrl+Shift+M on Windows, Cmd+Shift+M on Mac)
3. Select mobile device
4. Test these:
   - [ ] Sidebar hidden on mobile
   - [ ] Hamburger menu visible
   - [ ] Layout adjusts properly
   - [ ] Cards stack vertically
   - [ ] Forms are usable on touch
   - [ ] Buttons are large enough (44px+)

### Recommended Breakpoints to Test:
- iPhone SE: 375px
- iPad: 768px
- Desktop: 1024px+

## ♿ Accessibility Testing

### Keyboard Navigation:
- [ ] Tab through all interactive elements
- [ ] Shift+Tab to go backwards
- [ ] Enter to click buttons
- [ ] Space to toggle checkboxes
- [ ] Escape to close modals

### Screen Reader (Optional):
- [ ] Enable system screen reader:
  - macOS: Cmd+F5 (VoiceOver)
  - Windows: Win+Ctrl+Enter (Narrator)
- [ ] Navigate page with screen reader
- [ ] Verify form labels are announced

## 🐛 Common Issues & Fixes

### Issue: "No applications shown"
**Fix**: Click "Add Application" to create your first application

### Issue: "Calendar shows no interviews"
**Fix**: Click "Schedule Interview" to add your first interview

### Issue: "Charts show no data"
**Fix**: Add at least one application for analytics to appear

### Issue: "Components not rendering"
**Fix**:
```bash
npm run dev
# or restart with fresh cache
rm -rf .next
npm run dev
```

### Issue: "Form submission fails silently"
**Fix**: Check browser console (F12) for errors, check that required fields are filled

## 🔧 Developer Notes

### Environment Variables Required:
```env
# These are optional for testing basic features:
OPENAI_API_KEY=optional (only needed for AI features)
CLEARBIT_API_KEY=optional (company logos use fallback)

# Auto-populated in development:
NODE_ENV=development (enables test mode)
```

### Test Data Location:
- Test user data: `lib/auth/test-user.ts`
- Mock applications: `app/(dashboard)/applications/page.tsx`
- Mock interviews: `app/(dashboard)/calendar/page.tsx`
- Mock documents: `app/(dashboard)/documents/page.tsx`

### To Re-enable Authentication:
Edit `proxy.ts` and remove the test mode routes:
```typescript
// Remove these lines from proxy.ts:
...(process.env.NODE_ENV === "development" ? [
  "/dashboard(.*)",
  // ... etc
] : []),
```

## 🎯 Full User Flow Test

Try this complete flow:
1. **Start**: Visit home page (`/`)
2. **Dashboard**: Go to dashboard, see empty state
3. **Create**: Add first application (Google, Software Engineer)
4. **View**: Switch between different view modes
5. **Filter**: Filter by status
6. **Interview**: Schedule an interview
7. **Calendar**: Check calendar
8. **Profile**: Update your profile
9. **AI**: Generate a cover letter
10. **Settings**: Change preferences

**Expected Result**: All features work smoothly without authentication prompts

---

## ✅ Ready to Test!

Run this command:
```bash
npm run dev
```

Then open `http://localhost:3003` in your browser.

**No login needed!** 🚀

---

### Questions?
- Check browser console (F12) for errors
- Look at Network tab for failed requests
- Check `POLISH_CHECKLIST.md` for known limitations
