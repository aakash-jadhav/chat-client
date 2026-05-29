import CollapsiblePanel from './CollapsiblePanel.jsx';
import ConnectCard from './ConnectCard.jsx';
import ProfileCard from './ProfileCard.jsx';

export default function SidebarAccordion({
  code,
  name,
  onNameChange,
  onConnect,
  connectError,
  connectLoading,
  open,
  onOpenChange,
}) {
  return (
    <CollapsiblePanel
      title="Profile & Connect"
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className="px-4 sm:px-5 pb-4 pt-4 space-y-4">
        <ProfileCard code={code} name={name} onNameChange={onNameChange} embedded />
        <ConnectCard
          onConnect={onConnect}
          error={connectError}
          loading={connectLoading}
          embedded
        />
      </div>
    </CollapsiblePanel>
  );
}
