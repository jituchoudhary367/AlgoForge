import { ArrowRight } from "lucide-react";

export function Collaborations() {
  const sharedWithMe = [
    {
      name: "Deep Learning Fundamentals",
      owner: "sarah_ml",
      role: "Editor",
      lastActivity: "3 hours ago",
    },
    {
      name: "Advanced NLP Techniques",
      owner: "mike_ds",
      role: "Viewer",
      lastActivity: "1 day ago",
    },
    {
      name: "Computer Vision Pipeline",
      owner: "emma_ai",
      role: "Editor",
      lastActivity: "2 days ago",
    },
    {
      name: "Time Series Analysis",
      owner: "alex_data",
      role: "Viewer",
      lastActivity: "5 days ago",
    },
  ];

  const mySharedProjects = [
    {
      name: "Support Vector Machine",
      collaboratorCount: 3,
      visibility: "Invite-only",
      lastActivity: "1 hour ago",
    },
    {
      name: "Random Forest Implementation",
      collaboratorCount: 5,
      visibility: "Public",
      lastActivity: "6 hours ago",
    },
    {
      name: "Neural Network Basics",
      collaboratorCount: 2,
      visibility: "Invite-only",
      lastActivity: "2 days ago",
    },
  ];

  const pendingInvites = [
    { email: "john.doe@example.com", role: "Editor" },
    { email: "jane.smith@example.com", role: "Viewer" },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <h1 className="text-white mb-6" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '24px' }}>
        Collaborations
      </h1>

      {/* Two Column Layout */}
      <div className="grid grid-cols-[65%_35%] gap-6">
        {/* Left Column */}
        <div>
          {/* Shared With Me */}
          <div className="mb-6">
            <div className="mb-4" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
              SHARED WITH ME
            </div>
            <div className="space-y-4">
              {sharedWithMe.map((project) => (
                <div
                  key={project.name}
                  className="rounded-xl p-4 flex items-center justify-between"
                  style={{ background: '#111111', border: '1px solid #262626' }}
                >
                  <div className="flex-1">
                    <h3 className="text-white mb-2" style={{ fontFamily: 'DM Sans', fontWeight: 500, fontSize: '15px' }}>
                      {project.name}
                    </h3>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full" style={{ background: '#505050' }} />
                        <span style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans' }}>
                          by {project.owner}
                        </span>
                      </div>
                      <span
                        className="px-2 py-1 rounded-lg text-xs"
                        style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                      >
                        {project.role}
                      </span>
                    </div>
                    <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                      Last activity {project.lastActivity}
                    </span>
                  </div>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ml-4"
                    style={{ border: '1px solid #262626', color: '#FFFFFF', fontFamily: 'DM Sans', fontSize: '14px' }}
                  >
                    Open
                    <ArrowRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* My Shared Projects */}
          <div>
            <div className="mb-4" style={{ color: '#505050', fontSize: '12px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
              MY SHARED PROJECTS
            </div>
            <div className="space-y-4">
              {mySharedProjects.map((project) => (
                <div
                  key={project.name}
                  className="rounded-xl p-4 flex items-center justify-between"
                  style={{ background: '#111111', border: '1px solid #262626' }}
                >
                  <div className="flex-1">
                    <h3 className="text-white mb-2" style={{ fontFamily: 'DM Sans', fontWeight: 500, fontSize: '15px' }}>
                      {project.name}
                    </h3>
                    <div className="flex items-center gap-3 mb-2">
                      <span style={{ color: '#606060', fontSize: '12px', fontFamily: 'DM Sans' }}>
                        {project.collaboratorCount} collaborators
                      </span>
                      <span
                        className="px-2 py-1 rounded-lg text-xs"
                        style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#A0A0A0', fontFamily: 'DM Sans', fontSize: '11px' }}
                      >
                        {project.visibility}
                      </span>
                    </div>
                    <span style={{ color: '#505050', fontSize: '12px', fontFamily: 'DM Sans' }}>
                      Last activity {project.lastActivity}
                    </span>
                  </div>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ml-4"
                    style={{ border: '1px solid #262626', color: '#FFFFFF', fontFamily: 'DM Sans', fontSize: '14px' }}
                  >
                    Open
                    <ArrowRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Invite Collaborator */}
          <div className="rounded-xl p-5" style={{ background: '#111111', border: '1px solid #262626' }}>
            <div className="mb-4" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
              INVITE COLLABORATOR
            </div>
            <div className="space-y-3">
              <input
                type="email"
                placeholder="Enter email address"
                className="w-full h-10 px-3 rounded-lg outline-none"
                style={{
                  background: '#0D0D0D',
                  border: '1px solid #262626',
                  color: '#FFFFFF',
                  fontFamily: 'DM Sans',
                  fontSize: '14px',
                }}
              />
              <select
                className="w-full h-10 px-3 rounded-lg outline-none"
                style={{
                  background: '#0D0D0D',
                  border: '1px solid #262626',
                  color: '#A0A0A0',
                  fontFamily: 'DM Sans',
                  fontSize: '14px',
                }}
              >
                <option>Editor</option>
                <option>Viewer</option>
                <option>Commenter</option>
              </select>
              <button
                className="w-full px-4 py-2 rounded-lg transition-colors"
                style={{ background: '#FFFFFF', color: '#000000', fontFamily: 'DM Sans', fontWeight: 500, fontSize: '14px' }}
              >
                Send Invite
              </button>
            </div>
          </div>

          {/* Pending Invites */}
          <div className="rounded-xl p-5" style={{ background: '#111111', border: '1px solid #262626' }}>
            <div className="mb-4" style={{ color: '#505050', fontSize: '11px', fontWeight: 500, fontFamily: 'DM Sans', letterSpacing: '0.05em' }}>
              PENDING INVITES
            </div>
            <div className="space-y-3">
              {pendingInvites.map((invite, index) => (
                <div key={index} className="pb-3" style={{ borderBottom: index < pendingInvites.length - 1 ? '1px solid #1E1E1E' : 'none' }}>
                  <div className="flex items-center justify-between mb-1">
                    <span style={{ color: '#FFFFFF', fontSize: '13px', fontFamily: 'DM Sans' }}>
                      {invite.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span style={{ color: '#A0A0A0', fontSize: '12px', fontFamily: 'DM Sans' }}>
                      {invite.role}
                    </span>
                    <span
                      className="px-2 py-1 rounded-lg text-xs"
                      style={{ background: '#1A1A1A', border: '1px solid #303030', color: '#505050', fontFamily: 'DM Sans', fontSize: '11px' }}
                    >
                      Pending
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
