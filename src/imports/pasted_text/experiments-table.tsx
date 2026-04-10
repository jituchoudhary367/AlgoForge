The following pages show "This page is under construction". 
Build them now using the EXACT same sidebar, topbar, colors, 
and components already established in this project.

SCREEN: Experiments
Breadcrumb: "My Projects / SVM / Experiments"
Sidebar active: Experiments

Project tab bar below topbar:
Overview | Formula | Code | Experiments(active) | Visualizations | Notes

Content:
Title "Experiments" + "+ New Run" white btn right

Full-width table (#111111, 1px #262626 borders):
Header row #161616, 12px uppercase #505050
Columns: Run Name / Kernel / C / Gamma / Accuracy / F1 / Train Time / Notes
4 data rows. Best metric cells: white bold. Others: #A0A0A0.

Below table — 2 side-by-side chart cards (#111111, 12px radius):
Left: "Accuracy by Run" — bar chart, white bars on #0D0D0D
Right: "Train Time by Run" — same style

━━━
SCREEN: Tags
Breadcrumb: "Tags" | Sidebar active: Tags

Title "Tags" 24px DM Sans 600 white
Subtitle "Browse and manage your algorithm tags" #A0A0A0 14px

Search input full-width (#111111, 1px #262626, 8px radius)

"ALL TAGS" label 12px uppercase #505050

Tag grid (4 columns, 16px gap):
Show 8 tag cards, each #111111 1px #262626 12px radius 20px padding:
- Tag name: 16px DM Sans 600 white (e.g. Supervised, NLP, Clustering, Optimization, Deep Learning, Regression, CV, RL)
- Project count: "14 projects" #A0A0A0 13px
- 3 related tag badges inside card
- Bottom: "View all →" #505050 12px

━━━
SCREEN: Collaborations
Breadcrumb: "Collaborations" | Sidebar active: Collaborations

Title "Collaborations" 24px DM Sans 600 white

2-column layout:
LEFT 65%:
"SHARED WITH ME" label 12px uppercase #505050
4 project rows each (#111111 card, 1px #262626, 12px radius, 16px padding):
- Project name white 15px DM Sans 500
- Owner: gray avatar + "by username" #606060 12px
- Your role badge: "Editor" or "Viewer" — #1A1A1A 1px #303030
- Last activity: "3 hours ago" #505050 12px
- Right: "Open →" ghost button

"MY SHARED PROJECTS" label 12px uppercase #505050 (below)
3 project rows same style but show:
- Collaborator count: "3 collaborators" #606060
- Visibility badge: "Invite-only" or "Public"

RIGHT 35%:
"INVITE COLLABORATOR" card (#111111 1px #262626 12px radius):
- Input: "Enter email address" (#0D0D0D 1px #262626)
- Role dropdown: Editor / Viewer / Commenter
- "Send Invite" white primary button full-width

"PENDING INVITES" card below:
2 rows showing email + role + "Pending" muted badge

━━━
SCREEN: Theory Tab (Project Workspace)
Breadcrumb: "My Projects / Support Vector Machine"
Sidebar active: My Projects

Project tab bar:
Overview | Theory(active) | Formula | Code | Experiments | Visualizations | Notes

2-column layout:
LEFT 65%:
Each section is a card (#111111 1px #262626 12px radius 16px padding, 12px gap):

DEFINITION
"A supervised learning algorithm that finds the optimal hyperplane to separate classes in high-dimensional space by maximizing the margin between support vectors."

INTUITION  
"Imagine drawing the widest possible street between two neighborhoods — SVM finds that street. Points closest to the boundary are support vectors."

MATHEMATICAL INTUITION
"Minimize ½||w||² subject to yᵢ(w·xᵢ + b) ≥ 1. The objective balances margin width against misclassification."

ASSUMPTIONS
- Data is linearly separable (or separable via kernel trick)
- Features are normalized/scaled
- Binary classification (extended via OvR for multiclass)

STRENGTHS
- Effective in high-dimensional spaces
- Memory efficient — uses only support vectors
- Versatile via kernel functions

WEAKNESSES
- Slow on large datasets
- Sensitive to feature scaling
- Hard to interpret

RIGHT 35%: 3 stacked cards (#111111 1px #262626 12px radius):
Card 1 "PROJECT INFO":
Category: Supervised | Difficulty: Intermediate
Tags: Classification, Kernel, Optimization
Created: Jan 12, 2025

Card 2 "LINKED FORMULAS":
→ Hinge Loss Function
→ Kernel Trick (RBF)
→ Lagrangian Dual

Card 3 "QUICK NOTES":
💡 "Kernel choice dramatically affects performance" — 2h ago
❌ "Forgot to normalize — accuracy dropped 12%" — 1d ago

━━━
SCREEN: Code Tab (Project Workspace)
Breadcrumb: "My Projects / Support Vector Machine"
Same tab bar, "Code" tab active

3-panel layout:
LEFT 180px (#0D0D0D, 1px #1E1E1E right border):
File tree label "FILES" 11px uppercase #505050
data_loader.py (active, white)
preprocessing.py (#606060)
model.py (#606060)
train.py (#606060)
evaluate.py (#606060)

CENTER (#0D0D0D):
Top bar: "model.py" filename + "▶ Run Cell" ghost btn + "▶ Run All" ghost btn
Code block (JetBrains Mono 13px):
Line numbers #303030 | keywords #D0D0D0 | rest #A0A0A0
Show ~20 lines of SVM Python code using sklearn

RIGHT 300px (#111111, 1px #1E1E1E left border):
"OUTPUT" label 11px uppercase #505050
Terminal output text JetBrains Mono 12px #A0A0A0:
"Training SVM... kernel=rbf, C=1.0"
"Accuracy: 0.9423"
"F1 Score: 0.9381"
Small white line chart for accuracy curve

Below divider "RECENT RUNS" 11px uppercase #505050:
2 rows: run name + accuracy badge + timestamp #505050

RULES: same colors, same fonts, same sidebar, same topbar on every screen.
No new components. No colors. Monochrome only.