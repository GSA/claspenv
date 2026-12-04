// The fixed name of the active deployment used by claspenv
export const ACTIVE_DEPLOYMENT = 'claspenv-active';

// The core environments
export const CORE_ENVIRONMENTS = ['dev', 'stage', 'prod'] as const;

// The names of all supported environments
export const ENVIRONMENTS = [...CORE_ENVIRONMENTS, 'local'] as const;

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
