import CollapsiblePanel from './CollapsiblePanel.jsx';
import Sidebar from './Sidebar.jsx';

export default function ChatsAccordion({
  connections,
  activePeerId,
  onSelectPeer,
  unreadByPeer,
  open,
  onOpenChange,
  totalUnread = 0,
}) {
  const activeName = connections.find((c) => c.peerId === activePeerId)?.name;

  const subtitle =
    activePeerId && activeName && !open
      ? activeName
      : connections.length > 0
        ? `${connections.length} chat${connections.length === 1 ? '' : 's'}`
        : null;

  return (
    <CollapsiblePanel
      id="sidebar-chats"
      title="Active Chats"
      badge={subtitle ?? (connections.length || undefined)}
      badgeHighlight={totalUnread > 0 && !open}
      open={open}
      onOpenChange={onOpenChange}
      className="lg:flex-1 lg:min-h-0 lg:flex lg:flex-col [&>div:last-child]:lg:flex-1 [&>div:last-child]:lg:min-h-0 [&>div:last-child>div]:lg:flex [&>div:last-child>div]:lg:flex-col [&>div:last-child>div]:lg:min-h-0"
    >
      <div className="px-4 sm:px-5 pb-4 pt-4 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col max-h-[min(50vh,320px)] lg:max-h-none">
        <Sidebar
          connections={connections}
          activePeerId={activePeerId}
          onSelectPeer={onSelectPeer}
          unreadByPeer={unreadByPeer}
          embedded
        />
      </div>
    </CollapsiblePanel>
  );
}
