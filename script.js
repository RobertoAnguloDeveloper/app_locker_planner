/**
 * ----------------------------------------------------------------
 * DataManager Class (Single Responsibility Principle)
 * ----------------------------------------------------------------
 * Its only job is to fetch and provide access to the project data from external files.
 */
class DataManager {
    constructor(dataPaths) {
        this.dataPaths = dataPaths;
        this.data = {};
    }

    // Fetches all JSON files concurrently and stores them.
    async loadAllData() {
        try {
            const fetchPromises = Object.entries(this.dataPaths).map(async ([key, path]) => {
                const response = await fetch(path);
                if (!response.ok) {
                    throw new Error(`Failed to fetch ${path}: ${response.statusText}`);
                }
                return [key, await response.json()];
            });
            
            const results = await Promise.all(fetchPromises);
            this.data = Object.fromEntries(results);

            console.log("All data loaded successfully:", this.data);
        } catch (error) {
            console.error("Failed to load project data:", error);
            // In a real app, you would display this error in the UI.
        }
    }

    getDataFor(view) {
        return this.data[view];
    }
}


/**
 * ----------------------------------------------------------------
 * Abstract ViewRenderer Class (Liskov Substitution Principle)
 * ----------------------------------------------------------------
 * Defines a contract that all specific renderers must follow.
 */
class ViewRenderer {
    render(data) {
        throw new Error("Render method must be implemented by subclasses.");
    }
    // Optional method for views that need interactivity after rendering.
    attachEventListeners() {}
}


/**
 * ----------------------------------------------------------------
 * Specific Renderer Classes (Single Responsibility Principle)
 * ----------------------------------------------------------------
 * Each class is responsible for rendering only one specific view.
 */

class BusinessModelRenderer extends ViewRenderer {
    render(data) {
        const cardsHtml = data.canvases.map(canvas => `
            <div class="bg-gray-800 p-6 rounded-lg shadow-lg">
                <h3 class="font-bold text-sky-400 mb-2">${canvas.title}</h3>
                <p class="text-gray-300">${canvas.content}</p>
            </div>
        `).join('');
        return `
            <div>
                <h2 class="text-3xl font-bold mb-2">${data.title}</h2>
                <p class="text-gray-400 mb-8">${data.description}</p>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${cardsHtml}
                </div>
            </div>`;
    }
}

class TreeRenderer extends ViewRenderer {
    // Helper method to recursively build tree HTML
    _generateTreeHtml(node) {
        const folderIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5 inline-block mr-2 text-yellow-400"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`;
        const fileIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5 inline-block mr-2 text-gray-400"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`;
        const componentIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5 inline-block mr-2 text-cyan-400"><path d="m12 19-7-5 7-5 7 5-7 5z"/><path d="m12 12-7-5 7-5 7 5-7 5z"/></svg>`;
        
        let childrenHtml = '';
        if (node.children && node.children.length > 0) {
            childrenHtml = `<ul>${node.children.map(child => this._generateTreeHtml(child)).join('')}</ul>`;
        }
        
        let icon = componentIcon; // Default icon
        if (node.icon === 'folder') icon = folderIcon;
        if (node.icon === 'file') icon = fileIcon;

        return `<li><div class="text-lg py-2 flex items-center">${icon}${node.name}</div>${childrenHtml}</li>`;
    }
}

class ComponentsRenderer extends TreeRenderer {
    render(data) {
        const treeHtml = this._generateTreeHtml(data);
        return `
            <div>
                <h2 class="text-3xl font-bold mb-2">Application Components Chart</h2>
                <p class="text-gray-400 mb-8">A hierarchical view of the main software components.</p>
                <div class="bg-gray-800 p-6 rounded-lg shadow-lg tree">
                    <ul>${treeHtml}</ul>
                </div>
            </div>`;
    }
}

class FolderStructureRenderer extends TreeRenderer {
    render(data) {
        const treeHtml = this._generateTreeHtml(data);
        return `
            <div>
                <h2 class="text-3xl font-bold mb-2">Project Folder Structure</h2>
                <p class="text-gray-400 mb-8">A typical folder structure for the Android project.</p>
                <div class="bg-gray-800 p-6 rounded-lg shadow-lg tree">
                     <ul>${treeHtml}</ul>
                </div>
            </div>`;
    }
}

class BacklogRenderer extends ViewRenderer {
     render(data) {
        const priorityClasses = { "Highest": "bg-red-500 text-red-100", "High": "bg-yellow-500 text-yellow-100", "Medium": "bg-blue-500 text-blue-100", "Low": "bg-green-500 text-green-100"};
        const rowsHtml = data.map(item => `
            <tr class="border-b border-gray-700 hover:bg-gray-800">
                <td class="p-4">${item.id}</td>
                <td class="p-4">${item.userStory}</td>
                <td class="p-4 text-center"><span class="px-2 py-1 text-xs font-semibold rounded-full ${priorityClasses[item.priority] || 'bg-gray-500'}">${item.priority}</span></td>
                <td class="p-4 text-center">${item.estimate}</td>
                <td class="p-4">${item.epic}</td>
            </tr>`).join('');

        return `
            <div>
                <h2 class="text-3xl font-bold mb-2">Product Backlog</h2>
                <p class="text-gray-400 mb-8">A prioritized list of features, enhancements, and tasks.</p>
                <div class="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
                    <table class="w-full text-left">
                        <thead class="bg-gray-700 text-gray-300 uppercase text-sm"><tr><th class="p-4">ID</th><th class="p-4">User Story / Task</th><th class="p-4 text-center">Priority</th><th class="p-4 text-center">Estimate (SP)</th><th class="p-4">Epic</th></tr></thead>
                        <tbody>${rowsHtml}</tbody>
                    </table>
                </div>
            </div>`;
    }
}

class PlannerRenderer extends ViewRenderer {
    render(data) {
        const columns = [ { id: 'todo', title: 'To Do' }, { id: 'inProgress', title: 'In Progress' }, { id: 'done', title: 'Done' } ];
        const columnsHtml = columns.map(column => {
            const cardsHtml = (data[column.id] || []).map(card => `
                <div class="planner-card p-4 rounded-lg mb-4 shadow-md" draggable="true" data-id="${card.id}">
                    <p class="font-semibold">${card.title}</p>
                    <p class="text-sm text-gray-400 mt-2">ID: ${card.id}</p>
                    <div class="text-xs text-right mt-2 font-medium">${card.assignee}</div>
                </div>`).join('');
            return `
                <div class="planner-column p-4 rounded-lg" data-column="${column.id}">
                    <h3 class="text-lg font-bold mb-4 text-sky-400 border-b-2 border-sky-400 pb-2">${column.title} <span class="text-sm text-gray-400 font-normal">(${(data[column.id] || []).length})</span></h3>
                    <div class="space-y-4 min-h-[200px] dropzone">${cardsHtml}</div>
                </div>`;
        }).join('');

        return `
            <div>
                <h2 class="text-3xl font-bold mb-2">Sprint Planner</h2>
                <p class="text-gray-400 mb-8">A Kanban-style board for tracking sprint progress. You can drag and drop cards.</p>
                <div id="planner-board" class="grid grid-cols-1 md:grid-cols-3 gap-6">${columnsHtml}</div>
            </div>`;
    }
    
    attachEventListeners() {
        const board = document.getElementById('planner-board');
        if (board) {
            new PlannerDragDrop(board);
        }
    }
}

class UseCasesRenderer extends ViewRenderer {
    render(data) {
        const casesHtml = data.map(useCase => `
            <div class="bg-gray-800 p-6 rounded-lg shadow-lg">
                <h3 class="text-xl font-bold text-sky-400 mb-2">${useCase.title}</h3>
                <p class="text-gray-400 italic mb-4">${useCase.description}</p>
                <ul class="list-disc list-inside space-y-2 text-gray-300">
                    ${useCase.userStories.map(story => `<li>${story}</li>`).join('')}
                </ul>
            </div>
        `).join('');

        return `
             <div>
                <h2 class="text-3xl font-bold mb-2">Use Cases & User Stories</h2>
                <p class="text-gray-400 mb-8">Describing user interactions with the system to achieve specific goals.</p>
                <div class="space-y-6">
                   ${casesHtml}
                </div>
            </div>`;
    }
}

class ArchitectureRenderer extends ViewRenderer {
    render(data) {
        // Safely access data using optional chaining (?.) and the nullish coalescing operator (??)
        const layeredArchSection = data.sections?.find(s => s.title.includes("Layered"));
        const nativeCommSection = data.sections?.find(s => s.title.includes("Native"));

        return `
            <div>
                <h2 class="text-3xl font-bold mb-2">${data.title ?? 'Architecture Overview'}</h2>
                <p class="text-gray-400 mb-8">${data.description ?? 'Details about the application architecture.'}</p>

                <!-- Layered Architecture Section -->
                <div class="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
                    <h3 class="text-xl font-bold text-sky-400 mb-4">${layeredArchSection?.title ?? 'Layered Architecture Not Found'}</h3>
                    <p class="text-gray-300 mb-6">${layeredArchSection?.content ?? 'Content for this section is missing.'}</p>
                    <div class="arch-diagram">
                        <svg width="100%" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet">
                            {/* SVG content for layered architecture diagram remains the same */}
                            <rect class="layer-bg" x="10" y="20" width="380" height="280" rx="10" />
                            <rect class="layer-bg" x="30" y="40" width="340" height="240" rx="10" />
                            <rect class="layer-bg" x="50" y="60" width="300" height="200" rx="10" />
                            <rect class="layer-bg" x="70" y="80" width="260" height="160" rx="10" />
                            <text x="200" y="105" class="layer-title">Presentation Layer</text>
                            <text x="200" y="125" class="layer-desc">Screens, Widgets</text>
                            <text x="200" y="155" class="layer-title">Application Layer</text>
                            <text x="200" y="175" class="layer-desc">State (BLoC), Services</text>
                            <text x="200" y="205" class="layer-title">Domain Layer</text>
                            <text x="200" y="225" class="layer-desc">Core Models, Repositories (Abstract)</text>
                            <text x="200" y="270" class="layer-title">Infrastructure Layer</text>
                            <text x="200" y="290" class="layer-desc">Platform Channels, Data Sources</text>
                        </svg>
                    </div>
                </div>

                <!-- Platform Channel Communication Section -->
                <div class="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 class="text-xl font-bold text-sky-400 mb-4">${nativeCommSection?.title ?? 'Native Communication Not Found'}</h3>
                    <p class="text-gray-300 mb-6">${nativeCommSection?.content ?? 'Content for this section is missing.'}</p>
                     <div class="arch-diagram">
                        <svg width="100%" viewBox="0 0 500 200" preserveAspectRatio="xMidYMid meet">
                             {/* SVG content for platform communication diagram remains the same */}
                            <rect x="10" y="50" width="180" height="100" rx="8" class="component-box" />
                            <text x="100" y="90" class="layer-title">Flutter App (Dart)</text>
                            <text x="100" y="110" class="layer-desc">UI & App Logic</text>
                            <rect x="310" y="50" width="180" height="100" rx="8" class="component-box" />
                            <text x="400" y="80" class="layer-title">Native Android</text>
                            <text x="400" y="100" class="layer-desc">Device Admin API</text>
                            <text x="400" y="120" class="layer-desc">App Usage Stats</text>
                            <path d="M 195 100 L 305 100" class="arrow" marker-end="url(#arrowhead)" />
                            <text x="250" y="85" class="channel-text">MethodChannel</text>
                            <text x="250" y="120" class="channel-text-desc">(Invoke Native Method)</text>
                            <defs>
                                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                                    <polygon points="0 0, 10 3.5, 0 7" />
                                </marker>
                            </defs>
                        </svg>
                    </div>
                </div>
            </div>
        `;
    }
}


/**
 * ----------------------------------------------------------------
 * PlannerDragDrop Class (Single Responsibility Principle)
 * ----------------------------------------------------------------
 * Encapsulates all logic for the drag-and-drop functionality.
 */
class PlannerDragDrop {
    constructor(boardElement) {
        this.board = boardElement;
        this.draggedCard = null;
        this.addEventListeners();
    }
    
    addEventListeners() {
        const cards = this.board.querySelectorAll('.planner-card');
        const columns = this.board.querySelectorAll('.planner-column');

        cards.forEach(card => {
            card.addEventListener('dragstart', this.onDragStart.bind(this));
            card.addEventListener('dragend', this.onDragEnd.bind(this));
        });
        
        columns.forEach(column => {
            column.addEventListener('dragover', this.onDragOver.bind(this));
            column.addEventListener('dragleave', this.onDragLeave.bind(this));
            column.addEventListener('drop', this.onDrop.bind(this));
        });
    }

    onDragStart(e) {
        this.draggedCard = e.target;
        setTimeout(() => this.draggedCard.classList.add('dragging'), 0);
    }

    onDragEnd() {
        if(this.draggedCard) {
            this.draggedCard.classList.remove('dragging');
        }
        this.draggedCard = null;
    }

    onDragOver(e) {
        e.preventDefault();
        const column = e.currentTarget;
        column.classList.add('drag-over');
    }
    
    onDragLeave(e) {
        e.currentTarget.classList.remove('drag-over');
    }

    onDrop(e) {
        e.preventDefault();
        const column = e.currentTarget;
        const dropzone = column.querySelector('.dropzone');
        column.classList.remove('drag-over');

        if (this.draggedCard) {
            const afterElement = this.getDragAfterElement(dropzone, e.clientY);
            if (afterElement == null) {
                dropzone.appendChild(this.draggedCard);
            } else {
                dropzone.insertBefore(this.draggedCard, afterElement);
            }
        }
    }
    
    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.planner-card:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
}


/**
 * ----------------------------------------------------------------
 * DashboardApp Class (Orchestrator / Controller)
 * ----------------------------------------------------------------
 * Initializes the application, handles navigation, and coordinates
 * between the data manager and the appropriate view renderer.
 */
class DashboardApp {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.contentArea = document.getElementById('content-area');
        this.navLinks = document.querySelectorAll('#sidebar-nav a');

        this.viewRenderers = {
            'businessModel': new BusinessModelRenderer(),
            'components': new ComponentsRenderer(),
            'folderStructure': new FolderStructureRenderer(),
            'backlog': new BacklogRenderer(),
            'planner': new PlannerRenderer(),
            'useCases': new UseCasesRenderer(),
            'architecture': new ArchitectureRenderer()
        };
    }

    async init() {
        this.contentArea.innerHTML = `<p class="text-gray-400">Loading project data...</p>`;
        await this.dataManager.loadAllData();
        this.setupNavigation();
        this.renderView('businessModel'); // Render initial view
    }

    setupNavigation() {
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const viewName = link.dataset.view;
                
                this.navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                this.renderView(viewName);
            });
        });
    }

    renderView(viewName) {
        const renderer = this.viewRenderers[viewName];
        if (!renderer) {
            this.contentArea.innerHTML = `<h2 class="text-2xl text-red-500">Error: View "${viewName}" not found.</h2>`;
            return;
        }

        const data = this.dataManager.getDataFor(viewName);
        if (!data) {
            this.contentArea.innerHTML = `<p class="text-gray-400">Waiting for data...</p>`;
            return;
        }

        this.contentArea.innerHTML = renderer.render(data);
        renderer.attachEventListeners();
    }
}

// --- Application Entry Point ---
document.addEventListener('DOMContentLoaded', () => {
    const dataPaths = {
        businessModel: './data/businessModel.json',
        components: './data/components.json',
        folderStructure: './data/folderStructure.json',
        backlog: './data/backlog.json',
        planner: './data/planner.json',
        useCases: './data/useCases.json',
        architecture: './data/architecture.json' // Added the path for the new architecture data file
    };
    
    const dataManager = new DataManager(dataPaths);
    const app = new DashboardApp(dataManager);
    
    app.init();
});

