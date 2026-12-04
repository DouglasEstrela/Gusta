import type { EquippedIdentity } from "../queries";
import { frameClass } from "../categories";

export function Identity({
  displayName,
  equipped,
}: {
  displayName: string;
  equipped: EquippedIdentity | null;
}) {
  const avatar = equipped?.avatar;
  const frame = equipped?.frame;
  const title = equipped?.title;
  const hasAvatarDecoration = Boolean(avatar || frame);

  return (
    <div className="identity">
      {hasAvatarDecoration && (
        <span
          aria-label={[avatar?.name, frame?.name].filter(Boolean).join(", ")}
          className={`identity-avatar ${frameClass(frame?.asset)}`}
          role="img"
        >
          {avatar?.asset}
        </span>
      )}
      <div className="identity-copy">
        <p className="identity-name">{displayName}</p>
        {title && <p className="identity-title">{title.name}</p>}
      </div>
    </div>
  );
}
