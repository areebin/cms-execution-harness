export type HealthStatusInput = {
  serviceName: string;
  version: string;
  now: Date;
};

export type HealthStatus = {
  service: string;
  status: 'healthy';
  version: string;
  checkedAt: string;
};

export function getHealthStatus(input: HealthStatusInput): HealthStatus {
  return {
    service: input.serviceName,
    status: 'healthy',
    version: input.version,
    checkedAt: input.now.toISOString()
  };
}
