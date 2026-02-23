// src/lib/constants.ts
export const LOGO_URL = "https://res.cloudinary.com/dipugmopt/image/upload/v1753371311/ChatGPT_Image_Jul_24_2025_09_04_04_PM_odujhi.png";

export const JOB_STATUS = {
    OPEN: 'open',
    IN_PROGRESS: 'in-progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
} as const;

export const USER_ROLES = {
    CLIENT: 'client',
    FREELANCER: 'freelancer',
} as const;

export const PROPOSAL_STATUS = {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected',
    COMPLETED: 'completed',
} as const;
