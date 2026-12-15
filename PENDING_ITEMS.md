# SehatLink Phase 1 - Pending Items

This checklist tracks unfinished or not-yet-verified work for the basic
healthcare discovery prototype. The app already has the main home, search,
hospital details, and doctor details screens.

## Fixes and checks

- [ ] **Make the "Doctors" quick-search category work.** It currently searches
  for the word `doctor`, but the local search helper does not treat that as a
  request to show doctors. Decide whether it should show all demo doctors or
  open a doctor-discovery list, then verify the category on a device.
- [ ] **Check search clearing behavior.** On the Search Results screen, clear
  the search field and confirm the old results and result count do not remain
  visible as if they matched the cleared query.
- [ ] **Run the app on a physical phone.** TypeScript and Expo project checks
  passed, but the app has not yet been confirmed running on a phone. Try the
  main flow: search MRI, Emergency, and Cardiologist; open a hospital; open a
  doctor; and try a search with no matches.

## Confirm the intended setup

- [ ] **Confirm the styling choice.** The project currently uses React Native
  `StyleSheet`; NativeWind is not installed or configured. Decide whether to
  keep the existing styling or add NativeWind before spending time changing
  screens.
- [ ] **Keep the current routing unless there is a specific reason to migrate.**
  The app uses Expo Router file-based navigation, rather than defining a
  React Navigation navigator directly. Its route files are in `src/app/`, and
  this fits the existing Expo project structure.

## Not part of Phase 1

Backend/API, PostgreSQL/PostGIS, Prisma, real hospital data or integrations,
appointments, referrals, patient records, authentication/RBAC, AI/NLP, voice,
and real-time synchronization are future-phase work. Do not implement them as
part of this checklist.
