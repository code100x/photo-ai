interface VersionHistoryProps {
  projectId: string;
}

const VersionHistory = ({ projectId }: VersionHistoryProps) => {
  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold">Version History</h3>
      <p className="text-gray-500">Version history for project {projectId} - Coming soon</p>
    </div>
  );
};

export default VersionHistory;