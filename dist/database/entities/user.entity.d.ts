export declare enum UserRole {
    USER = "USER",
    SUPERVISOR = "SUPERVISOR",
    ADMIN = "ADMIN"
}
export declare enum UserStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE"
}
export declare class User {
    id: string;
    email: string;
    password_hash: string;
    role: UserRole;
    status: UserStatus;
    created_at: Date;
}
