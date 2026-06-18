export type AuditMetadata = Record<string, string>;

export type CreateAuditEventInput = {
  id: string;
  occurredAt: Date;
  actorId: string;
  actorIp: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  metadata?: AuditMetadata;
};

export class AuditEvent {
  private constructor(
    public readonly id: string,
    public readonly occurredAt: Date,
    public readonly actorId: string,
    public readonly actorIp: string,
    public readonly action: string,
    public readonly targetType: string,
    public readonly targetId: string,
    public readonly summary: string,
    public readonly metadata: AuditMetadata
  ) {
    Object.freeze(this.metadata);
    Object.freeze(this);
  }

  static create(input: CreateAuditEventInput): AuditEvent {
    return new AuditEvent(
      input.id,
      input.occurredAt,
      input.actorId,
      input.actorIp,
      input.action,
      input.targetType,
      input.targetId,
      input.summary,
      { ...(input.metadata ?? {}) }
    );
  }
}
