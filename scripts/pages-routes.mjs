// These route names match the route tree in src/app/router/router.jsx.
export const pagesRoutes = [
    'signin', 'signup', 'signup/pending', 'dashboard',
    ...[
        'patients', 'patients/new', 'prescriptions', 'prescriptions/new',
        'refill-queue', 'appointments', 'appointments/settings', 'waiting-room',
        'financial', 'users', 'audit-logs', 'profile', 'help', 'access-denied',
    ].map((route) => `dashboard/${route}`),
];
