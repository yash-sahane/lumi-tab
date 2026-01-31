export declare const env: {
    readonly nodeEnv: string;
    readonly port: number;
    readonly apiVersion: string;
    readonly isProduction: boolean;
    readonly isDevelopment: boolean;
    readonly databaseUrl: string;
    readonly redisUrl: string;
    readonly jwt: {
        readonly accessSecret: string;
        readonly refreshSecret: string;
        readonly accessExpiresIn: string;
        readonly refreshExpiresIn: string;
    };
    readonly clientUrl: string;
    readonly stripe: {
        readonly secretKey: string;
        readonly webhookSecret: string;
        readonly basicPriceId: string;
        readonly proPriceId: string;
    };
    readonly cloudinary: {
        readonly cloudName: string;
        readonly apiKey: string;
        readonly apiSecret: string;
    };
    readonly email: {
        readonly host: string;
        readonly port: number;
        readonly user: string;
        readonly pass: string;
        readonly from: string;
    };
    readonly google: {
        readonly clientId: string;
        readonly clientSecret: string;
        readonly callbackUrl: string;
    };
};
export declare function validateEnv(): void;
//# sourceMappingURL=env.d.ts.map