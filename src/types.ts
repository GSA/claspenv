// The fixed name of the deployment used by claspenv
export const DEPLOYMENT = 'claspenv-active';

// The names of all supported environments
export const ENVIRONMENTS = ['dev', 'local', 'stage', 'prod'] as const;

/**
 * Top-level configuration for claspenv
 */
export type ClaspenvConfig<T extends string = Environment> = Partial<
  Record<T, EnvironmentConfig>
>;

/**
 * The ID of a supported environment
 */
export type Environment = (typeof ENVIRONMENTS)[number];

/**
 * Configuration for a single environment
 */
export type EnvironmentConfig = {
  script_id: string;
};
