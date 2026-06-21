/** User-scoped Firestore path helpers — never use raw uid from client input without auth check. */
export const userProfileDoc = (uid: string): string => `users/${uid}/profile/main`;

export const userTravelPlanCollection = (uid: string): string => `users/${uid}/travelPlans`;

export const userDailyPlanCollection = (uid: string): string => `users/${uid}/dailyPlans`;

export const userTravelPlanDoc = (uid: string, planId: string): string =>
  `${userTravelPlanCollection(uid)}/${planId}`;

export const userDailyPlanDoc = (uid: string, planId: string): string =>
  `${userDailyPlanCollection(uid)}/${planId}`;
