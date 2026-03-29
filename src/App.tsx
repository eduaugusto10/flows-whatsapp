import { useState, useMemo } from "react";
import { 
  Search, 
  HelpCircle, 
  Bell, 
  LayoutGrid, 
  ChevronsLeft, 
  Plus, 
  Type, 
  Image as ImageIcon, 
  MousePointer2, 
  CircleDot, 
  GripVertical, 
  Heading1,
  Heading2,
  List, 
  Layout, 
  ArrowLeft, 
  MoreVertical, 
  Info, 
  Eye, 
  Settings, 
  Send, 
  CheckCircle, 
  ChevronsUpDown, 
  Code,
  AlignLeft,
  Calendar,
  CheckSquare,
  ChevronDown,
  Database,
  ToggleRight,
  UserCheck,
  Box,
  Rows,
  Columns,
  Minus,
  Video,
  Link,
  X,
  Copy,
  MonitorSmartphone,
  Trash2,
  Camera,
  AlertCircle,
  Undo2,
  ExternalLink,
  AlignLeft as AlignLeftIcon,
  AlignCenter,
  AlignRight,
  Upload
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./lib/utils";
import { 
  DndContext, 
  useDraggable, 
  useDroppable, 
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects
} from "@dnd-kit/core";
import { 
  SortableContext, 
  verticalListSortingStrategy,
  useSortable,
  arrayMove
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { nanoid } from "nanoid";

// --- Types ---
interface FlowComponent {
  id: string;
  type: string;
  label: string;
  props: Record<string, any>;
}

interface FlowScreen {
  id: string;
  title: string;
  components: FlowComponent[];
  data: Record<string, any>;
  terminal?: boolean;
  success?: boolean;
  routing?: string[];
}

interface LibraryItem {
  type: string;
  label: string;
  icon: any;
  defaultProps: Record<string, any>;
}

// --- Constants ---
const COMPONENT_CATEGORIES: { title: string; components: LibraryItem[] }[] = [
  {
    title: "Text",
    components: [
      { type: "Heading", label: "Heading", icon: Heading1, defaultProps: { text: "Booking Request", visible: true } },
      { type: "Subheading", label: "Subheading", icon: Heading2, defaultProps: { text: "WhatsApp Business", visible: true } },
      { type: "Body", label: "Body", icon: Type, defaultProps: { text: "Welcome to Gusto!", visible: true } },
      { type: "Caption", label: "Caption", icon: Type, defaultProps: { text: "Small caption text", visible: true } },
    ]
  },
  {
    title: "Inputs",
    components: [
      { type: "TextInput", label: "TextInput", icon: Type, defaultProps: { label: "Full Name", placeholder: "Enter your name", required: true, visible: true } },
      { type: "TextArea", label: "TextArea", icon: AlignLeft, defaultProps: { label: "Special Requests", placeholder: "Any allergies?", required: false, visible: true } },
      { type: "DatePicker", label: "DatePicker", icon: Calendar, defaultProps: { label: "Date", required: true, visible: true } },
      { type: "CheckboxGroup", label: "CheckboxGroup", icon: CheckSquare, defaultProps: { label: "Preferences", options: ["Option 1"], visible: true } },
      { type: "RadioButtons", label: "RadioButtons", icon: CircleDot, defaultProps: { label: "Seating", options: ["Indoor", "Outdoor"], visible: true } },
      { type: "Dropdown", label: "Dropdown", icon: ChevronDown, defaultProps: { label: "Location", options: ["Downtown", "Uptown"], visible: true } },
      { type: "Switch", label: "Switch", icon: ToggleRight, defaultProps: { label: "Notifications", visible: true } },
      { type: "OptIn", label: "OptIn", icon: UserCheck, defaultProps: { label: "Marketing", visible: true } },
    ]
  },
  {
    title: "Media & Actions",
    components: [
      { type: "Image", label: "Image", icon: ImageIcon, defaultProps: { src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBWGca38frtyv69YuK9pqOiYPCwiZI_0zeDGOpWKtkibOOqua5ids9cO73lauUb9Y06sx_kO9Xj8S6w21y7iIxO6OExes_g9r-_SxNihzfZqUV55ZZgD9yFC2xs1jGA45HVtQ8Wr1jXSUXj9Q_uRXMSLmxUxMtNG15MfpKKoyw9J4QGM6lXnzt_Yzoh_zwe99ziPD4JptaLTWdVVmbuWmMVT7cGsYPnJ0SUAQDPPhOF8VKIr3dPuyUrlRqYiKgbcv8MVca9pR8NgB0", visible: true } },
      { type: "Video", label: "Video", icon: Video, defaultProps: { src: "", visible: true } },
      { type: "EmbeddedLink", label: "EmbeddedLink", icon: Link, defaultProps: { text: "Learn more", url: "https://example.com", visible: true } },
      { type: "PhotoPicker", label: "PhotoPicker", icon: Camera, defaultProps: { label: "Upload Photo", name: "photo", minPhotos: 1, maxPhotos: 2, visible: true } },
      { type: "Footer", label: "Footer", icon: Layout, defaultProps: { label: "Submit", action: "complete", visible: true } },
    ]
  },
  {
    title: "Layout",
    components: [
      { type: "Container", label: "Container", icon: Box, defaultProps: { visible: true } },
      { type: "Row", label: "Row", icon: Rows, defaultProps: { visible: true } },
      { type: "Column", label: "Column", icon: Columns, defaultProps: { visible: true } },
      { type: "Divider", label: "Divider", icon: Minus, defaultProps: { visible: true } },
    ]
  }
];

// --- Components ---

function DraggableLibraryItem({ item }: { item: LibraryItem; key?: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `lib-${item.type}`,
    data: item
  });

  return (
    <div 
      ref={setNodeRef} 
      {...listeners} 
      {...attributes}
      className={cn(
        "bg-surface-container-lowest p-3 rounded-xl ambient-shadow flex flex-col items-center justify-center cursor-grab border border-transparent hover:border-primary transition-all group",
        isDragging && "opacity-50 border-primary"
      )}
    >
      <item.icon className="text-primary w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
      <span className="text-[10px] font-medium text-center leading-tight">{item.label}</span>
    </div>
  );
}

function SortableFlowComponent({ 
  component, 
  isSelected, 
  onClick,
  onDelete
}: { 
  component: FlowComponent; 
  isSelected: boolean; 
  onClick: () => void;
  onDelete: () => void;
  key?: string | number;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: component.id,
    data: component
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const renderContent = () => {
    switch (component.type) {
      case "Image":
        return (
          <div className="rounded-xl overflow-hidden">
            <img 
              alt="Component" 
              className="w-full h-32 object-cover" 
              src={component.props.src}
              referrerPolicy="no-referrer"
            />
            <div className="p-2 flex justify-between items-center bg-surface-container-low">
              <span className="text-[10px] font-bold uppercase text-outline">Header Image</span>
              <MoreVertical className="w-4 h-4 text-outline" />
            </div>
          </div>
        );
      case "Video":
        return (
          <div className="rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
            <Video className="w-8 h-8 text-white/50" />
          </div>
        );
      case "EmbeddedLink":
        return (
          <div className="p-2">
            <div className="text-primary text-sm font-medium underline flex items-center gap-1">
              <Link className="w-3 h-3" />
              {component.props.text}
            </div>
          </div>
        );
      case "Text":
      case "Heading":
      case "Subheading":
      case "Body":
      case "Caption":
        return (
          <div className="p-2">
            <h5 className={cn(
              component.type === "Heading" ? "text-lg font-bold" : 
              component.type === "Subheading" ? "text-sm text-outline font-bold" : 
              component.type === "Caption" ? "text-[10px] text-outline" :
              "text-sm",
              component.props.fontWeight === "bold" && "font-bold",
              component.props.fontStyle === "italic" && "italic"
            )}>
              {component.props.text}
            </h5>
          </div>
        );
      case "TextInput":
      case "TextArea":
        return (
          <div className="p-2">
            <div className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-3 text-xs text-outline/60 italic">
              {component.props.label || "Enter text..."}
            </div>
          </div>
        );
      case "DatePicker":
        return (
          <div className="space-y-1 p-2">
            <label className="text-[10px] font-bold text-outline uppercase">{component.props.label}</label>
            <div className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-2 flex items-center justify-between text-xs text-outline">
              <span>Select Date</span>
              <Calendar className="w-3 h-3" />
            </div>
          </div>
        );
      case "CheckboxGroup":
      case "RadioButtons":
        return (
          <div className="space-y-2 p-2">
            <label className="text-[10px] font-bold text-outline uppercase">{component.props.label}</label>
            {component.props.dataSource ? (
              <div className="text-[10px] font-mono text-primary italic bg-primary/5 p-1 rounded border border-primary/20">
                Dynamic: {component.props.dataSource}
              </div>
            ) : (
              component.props.options?.map((opt: string) => (
                <div key={opt} className="flex items-center gap-3">
                  <div className={cn(
                    "w-4 h-4 border-2 border-outline",
                    component.type === "RadioButtons" ? "rounded-full" : "rounded-sm"
                  )}></div>
                  <span className="text-xs font-medium">{opt}</span>
                </div>
              ))
            )}
          </div>
        );
      case "Dropdown":
        return (
          <div className="space-y-1 p-2">
            <label className="text-[10px] font-bold text-outline uppercase">{component.props.label}</label>
            <div className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-2 flex items-center justify-between text-xs text-outline">
              <span>{component.props.dataSource ? `Dynamic: ${component.props.dataSource}` : "Select Option"}</span>
              <ChevronDown className="w-3 h-3" />
            </div>
          </div>
        );
      case "Switch":
      case "OptIn":
        return (
          <div className="flex items-center justify-between p-2">
            <span className="text-xs font-medium">{component.props.label}</span>
            <div className={cn(
              "w-8 h-4 rounded-full bg-outline-variant relative",
              component.type === "OptIn" && "border-2 border-primary"
            )}>
              <div className="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
            </div>
          </div>
        );
      case "Container":
      case "Row":
      case "Column":
        return (
          <div className="p-4 border border-dashed border-outline-variant rounded-xl bg-surface-container-low flex items-center justify-center">
            <span className="text-[10px] font-bold text-outline uppercase tracking-widest">{component.type}</span>
          </div>
        );
      case "Divider":
        return (
          <div className="py-4 px-2">
            <div className="h-[1px] bg-outline-variant w-full"></div>
          </div>
        );
      case "Button":
      case "Footer":
        return (
          <div className="p-2">
            <div className="bg-primary text-white text-center py-3 rounded-xl font-bold text-sm shadow-lg">
              {component.props.label}
            </div>
          </div>
        );
      default:
        return (
          <div className="p-4 bg-surface-container-low rounded-xl border border-dashed border-outline-variant flex items-center justify-center">
            <span className="text-[10px] font-bold text-outline uppercase">{component.type}</span>
          </div>
        );
    }
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "relative group cursor-pointer rounded-xl border-2 transition-all",
        isSelected ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-outline-variant",
        isDragging && "opacity-50 z-50"
      )}
    >
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-1">
        {component.type !== "Footer" && (
          <>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 bg-white rounded-md shadow-sm border border-outline-variant text-error hover:bg-error-container transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
            <div {...listeners} {...attributes} className="p-1 bg-white rounded-md shadow-sm border border-outline-variant cursor-grab">
              <GripVertical className="w-3 h-3 text-outline" />
            </div>
          </>
        )}
      </div>
      {renderContent()}
    </div>
  );
}

// --- Main App ---

export default function App() {
  const [screens, setScreens] = useState<FlowScreen[]>([
    {
      id: "main_screen",
      title: "Main Screen",
      data: {},
      terminal: true,
      success: true,
      components: [
        {
          id: "initial_footer",
          type: "Footer",
          label: "Finish",
          props: { label: "Finish", action: "complete", visible: true }
        }
      ]
    }
  ]);

  const [activeScreenId, setActiveScreenId] = useState<string>("main_screen");
  const [selectedId, setSelectedId] = useState<string | null>("initial_footer");
  const [activeLibItem, setActiveLibItem] = useState<LibraryItem | null>(null);

  const activeScreen = useMemo(() => 
    screens.find(s => s.id === activeScreenId) || screens[0],
    [screens, activeScreenId]
  );

  const screenComponents = activeScreen.components;

  const setScreenComponents = (updater: FlowComponent[] | ((prev: FlowComponent[]) => FlowComponent[])) => {
    setScreens(prev => prev.map(s => {
      if (s.id === activeScreenId) {
        const newComponents = typeof updater === 'function' ? updater(s.components) : updater;
        return { ...s, components: newComponents };
      }
      return s;
    }));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const selectedComponent = useMemo(() => 
    screenComponents.find(c => c.id === selectedId), 
    [screenComponents, selectedId]
  );

  const addScreen = () => {
    // Generate a unique ID with only letters and underscores
    const generateValidId = (index: number) => {
      const alphabet = "abcdefghijklmnopqrstuvwxyz";
      let id = "";
      let n = index;
      while (n >= 0) {
        id = alphabet[n % 26] + id;
        n = Math.floor(n / 26) - 1;
      }
      return `screen_${id}`;
    };

    let newIndex = screens.length;
    let newId = generateValidId(newIndex);
    while (screens.some(s => s.id === newId)) {
      newIndex++;
      newId = generateValidId(newIndex);
    }

    const newScreen: FlowScreen = {
      id: newId,
      title: `New Screen ${screens.length + 1}`,
      components: [
        {
          id: nanoid(),
          type: "Footer",
          label: "Footer",
          props: { label: "Continue", action: "navigate", visible: true }
        }
      ],
      data: {},
      terminal: false,
      success: true
    };
    setScreens([...screens, newScreen]);
    setActiveScreenId(newId);
  };

  const deleteScreen = (id: string) => {
    if (screens.length <= 1) return;
    const newScreens = screens.filter(s => s.id !== id);
    setScreens(newScreens);
    if (activeScreenId === id) {
      setActiveScreenId(newScreens[0].id);
    }
  };

  const updateScreenTitle = (id: string, title: string) => {
    setScreens(prev => prev.map(s => s.id === id ? { ...s, title } : s));
  };

  const updateScreenId = (oldId: string, newId: string) => {
    // Sanitize: only alphabets and underscores
    const sanitizedId = newId.replace(/[^a-zA-Z_]/g, '');
    if (!sanitizedId || sanitizedId === oldId) return;
    
    // Check if newId already exists in other screens
    if (screens.some(s => s.id === sanitizedId)) return;

    setScreens(prev => prev.map(s => {
      // Update the screen ID itself
      const updatedScreen = s.id === oldId ? { ...s, id: sanitizedId } : s;
      
      // Update any component targets that pointed to the old ID
      const updatedComponents = updatedScreen.components.map(c => {
        if (c.props.target === oldId) {
          return { ...c, props: { ...c.props, target: sanitizedId } };
        }
        return c;
      });
      
      return { ...updatedScreen, components: updatedComponents };
    }));

    if (activeScreenId === oldId) {
      setActiveScreenId(sanitizedId);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.id.toString().startsWith("lib-")) {
      setActiveLibItem(active.data.current as LibraryItem);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveLibItem(null);

    if (!over) return;

    // Case 1: Dragging from library to screen
    if (active.id.toString().startsWith("lib-")) {
      const libItem = active.data.current as LibraryItem;
      const newComp: FlowComponent = {
        id: nanoid(),
        type: libItem.type,
        label: libItem.label,
        props: { ...libItem.defaultProps }
      };

      const overId = over.id.toString();
      const overIndex = screenComponents.findIndex(c => c.id === overId);
      
      let newComponents = [...screenComponents];
      
      if (overIndex !== -1) {
        // Drop at the position of the component we are over (inserts BEFORE it)
        newComponents.splice(overIndex, 0, newComp);
      } else {
        // Dropped on the container generally
        // If there's a footer, insert before it
        const footerIndex = newComponents.findIndex(c => c.type === "Footer");
        if (footerIndex !== -1 && newComp.type !== "Footer") {
          newComponents.splice(footerIndex, 0, newComp);
        } else {
          newComponents.push(newComp);
        }
      }

      // Enforce footer is last
      const footerIdx = newComponents.findIndex(c => c.type === "Footer");
      if (footerIdx !== -1 && footerIdx !== newComponents.length - 1) {
        const [footer] = newComponents.splice(footerIdx, 1);
        newComponents.push(footer);
      }

      setScreenComponents(newComponents);
      setSelectedId(newComp.id);
    } 
    // Case 2: Reordering on screen
    else if (active.id !== over.id) {
      setScreenComponents((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        
        // Prevent moving the footer itself
        if (items[oldIndex].type === "Footer") return items;

        let newItems = arrayMove(items, oldIndex, newIndex);
        
        // Enforce footer is last
        const footerIdx = newItems.findIndex(c => c.type === "Footer");
        if (footerIdx !== -1 && footerIdx !== newItems.length - 1) {
          const [footer] = newItems.splice(footerIdx, 1);
          newItems.push(footer);
        }
        return newItems;
      });
    }
  };

  const updateComponentProps = (id: string, newProps: Record<string, any>) => {
    setScreenComponents(prev => prev.map(c => 
      c.id === id ? { ...c, props: { ...c.props, ...newProps } } : c
    ));
  };

  const clearScreen = () => {
    setScreenComponents([]);
    setSelectedId(null);
  };

  const deleteComponent = (id: string) => {
    const comp = screenComponents.find(c => c.id === id);
    if (comp?.type === "Footer") return; // Prevent deleting footer
    setScreenComponents(prev => prev.filter(c => c.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [isDataObjectModalOpen, setIsDataObjectModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [generatedJson, setGeneratedJson] = useState("");
  const [dataObjectJson, setDataObjectJson] = useState("");

  const generateFlowJson = () => {
    const routingModel: Record<string, string[]> = {};
    const dataObjects: any[] = [];
    
    const flowScreens = screens.map((screen, index) => {
      // Build routing model
      let routes = screen.routing || [];
      if (routes.length === 0) {
        const nextScreens: string[] = [];
        screen.components.forEach(comp => {
          if ((comp.type === "Button" || comp.type === "Footer") && comp.props.action === "navigate" && comp.props.target) {
            if (!nextScreens.includes(comp.props.target)) {
              nextScreens.push(comp.props.target);
            }
          }
        });
        routes = nextScreens;
      }
      
      // Default sequential routing if still empty and there is a next screen
      if (routes.length === 0 && index < screens.length - 1) {
        routes = [screens[index + 1].id];
      }
      
      routingModel[screen.id] = routes;

      const screenData: Record<string, any> = {
        "ficha": {
          "type": "string",
          "__example__": "PROXIMA_FICHA"
        },
        "label_title": {
          "type": "string",
          "__example__": screen.title || "Screen Title"
        }
      };

      const getActionPayload = (props: any) => {
        const buttonText: Record<string, any> = {
          nextFicha: "${data.ficha}"
        };
        
        let media: string | undefined = undefined;

        screen.components.forEach(comp => {
          const name = comp.props.name || comp.id.replace(/-/g, "_");
          if (["TextInput", "TextArea", "DatePicker", "CheckboxGroup", "RadioButtons", "Dropdown", "Switch", "OptIn"].includes(comp.type)) {
            buttonText[name] = `\${form.${name}}`;
          } else if (comp.type === "PhotoPicker") {
            media = `\${form.${name}}`;
          }
        });

        return {
          nextFicha: "PROXIMA_FICHA",
          ...(media ? { media } : {}),
          buttonText,
          ...(props.payload || {})
        };
      };

      const dataKeysCount: Record<string, number> = {};
      
      // Helper to add to data and return reference
      const toData = (key: string, value: any, type: string = "string") => {
        if (value === undefined || value === null) return value;
        // If it's already a reference, return it
        if (typeof value === 'string' && value.startsWith('${data.')) return value;
        
        let baseKey = key;
        // Map some common keys to match user's preferred naming
        if (key === 'text') baseKey = 'label';
        if (key === 'label' && type === 'string') baseKey = 'label';
        
        dataKeysCount[baseKey] = (dataKeysCount[baseKey] || 0) + 1;
        const dataKey = dataKeysCount[baseKey] === 1 ? baseKey : `${baseKey}_${dataKeysCount[baseKey]}`;
        
        const dataEntry: any = {
          type,
          "__example__": value
        };

        if (type === "array") {
          dataEntry.items = {
            type: "object",
            properties: {
              id: { type: "string" },
              title: { type: "string" }
            }
          };
        }

        screenData[dataKey] = dataEntry;
        return `\${data.${dataKey}}`;
      };

      const children = screen.components.map((comp) => {
        const { type, props } = comp;
        const base: any = { type };

        // Map internal type to Meta type
        switch (type) {
          case "Heading": 
            base.type = "TextHeading"; 
            base.text = toData("heading", props.text); 
            break;
          case "Subheading": 
            base.type = "TextSubheading"; 
            base.text = toData("subheading", props.text); 
            break;
          case "Text": 
          case "Body": 
            base.type = "TextBody"; 
            base.text = toData("label", props.text); 
            if (props.fontWeight) base["font-weight"] = props.fontWeight;
            if (props.fontStyle) base["font-style"] = props.fontStyle;
            break;
          case "Caption": 
            base.type = "TextCaption"; 
            base.text = toData("caption", props.text); 
            if (props.fontWeight) base["font-weight"] = props.fontWeight;
            if (props.fontStyle) base["font-style"] = props.fontStyle;
            break;
          case "TextInput": 
            base.type = "TextInput"; 
            base.label = toData("label", props.label); 
            base.name = props.name || comp.id.replace(/-/g, "_"); 
            base.required = props.required; 
            if (props.inputType) base["input-type"] = props.inputType;
            if (props.placeholder) base.placeholder = toData("placeholder", props.placeholder);
            if (props.helperText) base["helper-text"] = toData("helper", props.helperText);
            if (props.minLength) base["min-length"] = props.minLength;
            if (props.maxLength) base["max-length"] = props.maxLength;
            break;
          case "TextArea": 
            base.type = "TextArea"; 
            base.label = toData("label", props.label); 
            base.name = props.name || comp.id.replace(/-/g, "_"); 
            base.required = props.required; 
            if (props.placeholder) base.placeholder = toData("placeholder", props.placeholder);
            if (props.helperText) base["helper-text"] = toData("helper", props.helperText);
            if (props.minLength) base["min-length"] = props.minLength;
            if (props.maxLength) base["max-length"] = props.maxLength;
            break;
          case "DatePicker": 
            base.type = "DatePicker"; 
            base.label = toData("label", props.label); 
            base.name = props.name || comp.id.replace(/-/g, "_"); 
            if (props.required) base.required = props.required;
            if (props.helperText) base["helper-text"] = toData("helper", props.helperText);
            break;
          case "CheckboxGroup": 
            base.type = "CheckboxGroup"; 
            base.label = toData("label", props.label); 
            base.name = props.name || comp.id.replace(/-/g, "_"); 
            base["data-source"] = props.dataSource || toData("options", props.options?.map((opt: string) => ({ id: opt.toLowerCase().replace(/\s/g, "_"), title: opt })) || [], "array");
            if (props.helperText) base["helper-text"] = toData("helper", props.helperText);
            if (props.required) base.required = props.required;
            break;
          case "RadioButtons": 
            base.type = "RadioButtonsGroup"; 
            base.label = toData("label", props.label); 
            base.name = props.name || comp.id.replace(/-/g, "_"); 
            base["data-source"] = props.dataSource || toData("options", props.options?.map((opt: string) => ({ id: opt.toLowerCase().replace(/\s/g, "_"), title: opt })) || [], "array");
            if (props.helperText) base["helper-text"] = toData("helper", props.helperText);
            if (props.required) base.required = props.required;
            if (props.triggerDataExchange) {
              base["on-select-action"] = {
                name: "data_exchange",
                payload: getActionPayload({})
              };
            }
            break;
          case "Dropdown": 
            base.type = "Dropdown"; 
            base.label = toData("label", props.label); 
            base.name = props.name || comp.id.replace(/-/g, "_"); 
            base["data-source"] = props.dataSource || toData("options", props.options?.map((opt: string) => ({ id: opt.toLowerCase().replace(/\s/g, "_"), title: opt })) || [], "array");
            if (props.helperText) base["helper-text"] = toData("helper", props.helperText);
            if (props.triggerDataExchange) {
              base["on-select-action"] = {
                name: "data_exchange",
                payload: getActionPayload({})
              };
            }
            break;
          case "Switch":
          case "OptIn":
            base.type = "Checkbox";
            base.label = toData("label", props.label);
            base.name = props.name || comp.id.replace(/-/g, "_");
            if (props.required) base.required = props.required;
            break;
          case "Image": 
            base.type = "Image"; 
            base.src = toData("image_src", props.src); 
            base.height = props.height || 200; 
            base["scale-type"] = props.scaleType || "cover";
            break;
          case "Video":
            base.type = "Video";
            base.src = toData("video_src", props.src);
            if (props.aspectRatio) base["aspect-ratio"] = props.aspectRatio;
            break;
          case "PhotoPicker":
            base.type = "PhotoPicker";
            base.label = toData("label", props.label);
            base.name = props.name || comp.id.replace(/-/g, "_");
            base["min-uploaded-photos"] = props.minPhotos || 1;
            base["max-uploaded-photos"] = props.maxPhotos || 2;
            if (props.required) base.required = props.required;
            if (props.helperText) base["helper-text"] = toData("helper", props.helperText);
            break;
          case "EmbeddedLink":
            base.type = "EmbeddedLink";
            base.text = toData("link_text", props.text);
            const linkAction = props.action || "open_url";
            if (linkAction === "open_url") {
              base["on-click-action"] = {
                name: "open_url",
                url: toData("link_url", props.url)
              };
            } else if (linkAction === "navigate") {
              base["on-click-action"] = {
                name: "navigate",
                next: {
                  type: "screen",
                  name: props.target || screens[0].id
                },
                payload: getActionPayload(props)
              };
            } else if (linkAction === "data_exchange") {
              base["on-click-action"] = {
                name: "data_exchange",
                payload: getActionPayload(props)
              };
            } else if (linkAction === "complete") {
              base["on-click-action"] = {
                name: "complete",
                payload: getActionPayload(props)
              };
            } else if (linkAction === "back") {
              base["on-click-action"] = {
                name: "back"
              };
            }
            break;
          case "Button": 
          case "Footer": 
            base.type = type; 
            base.label = toData("button_label", props.label); 
            if (props.enabled !== undefined) {
              if (typeof props.enabled === 'string' && props.enabled.startsWith('$')) {
                base.enabled = props.enabled;
              } else {
                base.enabled = props.enabled;
              }
            }
            if (props.action === "navigate") {
              base["on-click-action"] = {
                name: "navigate",
                next: {
                  type: "screen",
                  name: props.target || "NextScreen"
                },
                payload: getActionPayload(props)
              };
            } else if (props.action === "data_exchange") {
              base["on-click-action"] = {
                name: "data_exchange",
                payload: getActionPayload(props)
              };
            } else if (props.action === "open_url") {
              base["on-click-action"] = {
                name: "open_url",
                url: toData("button_url", props.url || "https://example.com")
              };
            } else if (props.action === "back") {
              base["on-click-action"] = {
                name: "back"
              };
            } else {
              base["on-click-action"] = {
                name: "complete",
                payload: getActionPayload(props)
              };
            }
            break;
          case "Divider": base.type = "Divider"; break;
          case "Container":
          case "Row":
          case "Column":
            base.type = type;
            break;
        }

        if (props.visible !== undefined) {
          if (typeof props.visible === 'string' && props.visible.startsWith('$')) {
            base.visible = props.visible;
          } else if (props.visible === false) {
            base.visible = false;
          }
        }

        return base;
      }).filter(Boolean);

      // Ensure at least one Footer exists in the children
      const hasFooter = children.some(child => child.type === "Footer");
      if (!hasFooter) {
        const hasAnyTerminal = screens.some(s => s.terminal);
        const isTerminal = screen.terminal || (!hasAnyTerminal && index === screens.length - 1);
        
        children.push({
          type: "Footer",
          label: toData("button_label", isTerminal ? "Finish" : "Continue"),
          "on-click-action": {
            name: isTerminal ? "complete" : "navigate",
            ...(isTerminal ? { payload: getActionPayload({}) } : { 
              next: { 
                type: "screen", 
                name: screens[index + 1]?.id || "NextScreen" 
              },
              payload: getActionPayload({})
            })
          }
        });
      }

      // Ensure at least one terminal screen exists. 
      const hasAnyTerminal = screens.some(s => s.terminal);
      const isTerminal = screen.terminal || (!hasAnyTerminal && index === screens.length - 1);

      const screenObj: any = {
        id: screen.id,
        title: `\${data.label_title}`,
        terminal: isTerminal,
        data: screenData,
        layout: {
          type: "SingleColumnLayout",
          children: [
            {
              type: "Form",
              name: `${screen.id.toLowerCase()}_form`,
              children
            }
          ]
        }
      };

      if (isTerminal) {
        const hasAnySuccess = screens.some(s => s.terminal && s.success !== false);
        screenObj.success = screen.success !== undefined ? screen.success : (!hasAnySuccess || screen.success === true);
      }

      // Prepare Data Object for this screen
      const screenDataObject: Record<string, any> = {};
      Object.entries(screenData).forEach(([key, val]) => {
        screenDataObject[key] = val.__example__;
      });

      dataObjects.push({
        ficha: screenDataObject.ficha || "FICHA_EXAMPLE",
        screen: screen.id,
        data: screenDataObject
      });

      return screenObj;
    });

    const flowJson = {
      version: "7.2",
      data_api_version: "3.0",
      routing_model: routingModel,
      screens: flowScreens
    };

    setGeneratedJson(JSON.stringify(flowJson, null, 4));
    setDataObjectJson(JSON.stringify(dataObjects, null, 4));
    setIsJsonModalOpen(true);
  };

  const generateDataObject = () => {
    // This is now handled within generateFlowJson to ensure consistency
    generateFlowJson();
    setIsJsonModalOpen(false); // Close the other one just in case
    setIsDataObjectModalOpen(true);
  };

  const importFlowJson = () => {
    try {
      const json = JSON.parse(importJsonText);
      if (!json.screens || !Array.isArray(json.screens)) {
        throw new Error("Invalid JSON: 'screens' array is missing.");
      }

      const newScreens: FlowScreen[] = json.screens.map((s: any) => {
        // Clean up data references if they exist
        const cleanData = (val: any) => {
          if (typeof val === "string" && val.startsWith("${data.") && val.endsWith("}")) {
            const key = val.substring(7, val.length - 1);
            return s.data?.[key]?.__example__ || val;
          }
          return val;
        };

        // Extract components from layout.children[0].children (assuming SingleColumnLayout -> Form)
        let layoutChildren = s.layout?.children || [];
        if (layoutChildren[0]?.type === "Form") {
          layoutChildren = layoutChildren[0].children || [];
        }

        const components: FlowComponent[] = layoutChildren.map((c: any) => {
          let type = c.type;
          const props: any = { ...c };
          delete props.type;

          // Reverse mapping Meta types to internal types
          if (type === "TextHeading") type = "Heading";
          else if (type === "TextSubheading") type = "Subheading";
          else if (type === "TextBody") type = "Body";
          else if (type === "TextCaption") type = "Caption";
          else if (type === "RadioButtonsGroup") type = "RadioButtons";
          else if (type === "Checkbox") {
            // Distinguish between Switch and OptIn based on label or context if possible, 
            // but default to Switch for now as they are similar
            type = "Switch";
          }

          // Map Meta properties back to internal props
          if (props.text) props.text = cleanData(props.text);
          if (props.label) props.label = cleanData(props.label);
          if (props.placeholder) props.placeholder = cleanData(props.placeholder);
          if (props["helper-text"]) {
            props.helperText = cleanData(props["helper-text"]);
            delete props["helper-text"];
          }
          if (props.src) props.src = cleanData(props.src);
          if (props["font-weight"]) {
            props.fontWeight = props["font-weight"];
            delete props["font-weight"];
          }
          if (props["font-style"]) {
            props.fontStyle = props["font-style"];
            delete props["font-style"];
          }
          if (props["min-uploaded-photos"]) {
            props.minPhotos = props["min-uploaded-photos"];
            delete props["min-uploaded-photos"];
          }
          if (props["max-uploaded-photos"]) {
            props.maxPhotos = props["max-uploaded-photos"];
            delete props["max-uploaded-photos"];
          }
          if (props["data-source"]) {
            const dataSource = cleanData(props["data-source"]);
            if (Array.isArray(dataSource)) {
              props.options = dataSource.map((opt: any) => opt.title || opt.id);
            }
            delete props["data-source"];
          }

          // Handle actions
          if (props["on-click-action"]) {
            const action = props["on-click-action"];
            props.action = action.name;
            if (action.payload) {
              if (action.name === "navigate") {
                props.target = action.next?.name;
              } else if (action.name === "open_url") {
                props.url = cleanData(action.url);
              }
            }
            delete props["on-click-action"];
          }

          return {
            id: nanoid(),
            type,
            label: type,
            props: { ...props, visible: props.visible !== undefined ? props.visible : true }
          };
        });

        return {
          id: s.id,
          title: cleanData(s.title) || s.id,
          components,
          data: s.data || {},
          terminal: s.terminal,
          success: s.success,
          routing: json.routing_model?.[s.id] || []
        };
      });

      if (newScreens.length === 0) {
        throw new Error("No screens found in the provided JSON.");
      }

      setScreens(newScreens);
      setActiveScreenId(newScreens[0].id);
      setIsImportModalOpen(false);
      setImportJsonText("");
      setImportError(null);
    } catch (err: any) {
      setImportError(err.message || "An error occurred while parsing the JSON.");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedJson);
  };

  const { setNodeRef: setDroppableRef } = useDroppable({
    id: "phone-screen",
  });

  return (
    <DndContext 
      sensors={sensors} 
      onDragStart={handleDragStart} 
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col h-screen bg-surface text-on-surface font-body antialiased overflow-hidden">
        {/* TopNavBar */}
        <nav className="flex justify-between items-center w-full px-6 h-16 bg-white z-50 fixed top-0 left-0 border-b border-surface-container">
          <div className="flex items-center gap-8">
            <span className="text-xl font-bold text-teal-900 font-headline tracking-tight">WhatsApp Flows Builder</span>
            <div className="flex gap-6 items-center">
              <a className="text-teal-700 border-b-2 border-teal-700 pb-1 text-sm font-medium" href="#">Dashboard</a>
              <a className="text-slate-600 hover:text-teal-600 text-sm font-medium transition-colors" href="#">Flows</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <input 
                className="bg-surface-container-low border-none rounded-full px-4 py-1.5 text-sm focus:ring-2 focus:ring-primary w-64 outline-none" 
                placeholder="Search components..." 
                type="text"
              />
              <Search className="absolute right-3 top-1.5 text-outline w-4 h-4" />
            </div>
            <button className="p-2 rounded-full hover:bg-slate-200/50 transition-colors cursor-pointer active:scale-95 duration-200">
              <HelpCircle className="text-outline w-5 h-5" />
            </button>
            <button className="p-2 rounded-full hover:bg-slate-200/50 transition-colors cursor-pointer active:scale-95 duration-200">
              <Bell className="text-outline w-5 h-5" />
            </button>
            <button className="bg-primary text-white px-6 py-2 rounded-full font-medium text-sm cursor-pointer active:scale-95 duration-200">
              Publish
            </button>
            <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container ml-2">
              <img 
                alt="User Profile" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC50S7OIL6qdnU1IGhC8oBgB5013xi2hTQyL7O4HJX-nkvovJ_jwzFoKNIeIwh0U8E_SRC4CUIup71_gm6U3Tq-GW-CUwjqjSX_MwC3vLHSs4fV_STaub1RQACAVAuzN-O7GN4IG_WlHuXGOw1jM_qApjSvt9OJwH0zGPaFxykSEpVcR4BwXgUOqlWo1HdRFNUJQMSJPa6n37JMtfJhieNVmu3QlK3XdGwDiOUF4cO-8iF-1qlJGLqxQwgAbude96aZ8g14CCr5GnM"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </nav>

        {/* Main Layout Container */}
        <div className="flex flex-1 pt-16 h-full overflow-hidden">
          {/* SideNavBar (Narrow) */}
          <aside className="fixed left-0 top-16 bottom-0 flex flex-col items-center bg-white w-20 z-40 border-r border-surface-container">
            <div className="flex flex-col items-center justify-center py-4 w-full bg-surface-container-low text-primary border-l-4 border-primary transition-all cursor-pointer">
              <LayoutGrid className="w-6 h-6" />
              <span className="text-[10px] mt-1 font-semibold uppercase tracking-wider">Components</span>
            </div>
            <div className="mt-auto flex flex-col items-center pb-6 gap-6">
              <div className="flex flex-col items-center text-slate-500 hover:text-teal-500 cursor-pointer">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div className="flex flex-col items-center text-slate-500 hover:text-teal-500 cursor-pointer">
                <ChevronsLeft className="w-6 h-6" />
              </div>
            </div>
          </aside>

          {/* Component Library Panel (Expanded) */}
          <aside className="ml-20 w-72 bg-surface-container-low h-full flex flex-col border-r border-surface-container overflow-y-auto no-scrollbar">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-sm font-bold font-headline text-on-surface">New Flow 01</h2>
                  <span className="text-[10px] text-secondary font-bold uppercase tracking-widest">Draft</span>
                </div>
                <button 
                  onClick={clearScreen}
                  className="w-8 h-8 rounded-full bg-error-container flex items-center justify-center text-on-error-container hover:scale-105 transition-transform"
                  title="Clear Screen"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-8">
                {COMPONENT_CATEGORIES.map((category) => (
                  <div key={category.title} className="space-y-3">
                    <h3 className="text-[10px] font-bold text-outline uppercase tracking-widest">{category.title}</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {category.components.map((comp) => (
                        <DraggableLibraryItem key={comp.type} item={comp} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <div className="bg-secondary-container/30 p-4 rounded-2xl border border-secondary-container">
                  <p className="text-[11px] text-on-secondary-container leading-relaxed">
                    <strong>Tip:</strong> Drag components directly onto the screen mockup to build your flow logic.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Central Workspace (Canvas) */}
          <main className="flex-1 bg-surface relative overflow-y-auto no-scrollbar flex flex-col items-center justify-start py-12">
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: "radial-gradient(#bec9c5 1px, transparent 1px)", backgroundSize: "24px 24px" }}></div>
            
            {/* Screen Tabs */}
            <div className="w-full max-w-[320px] mb-6 flex flex-wrap gap-2 z-10">
              {screens.map((screen) => (
                <div 
                  key={screen.id}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer border",
                    activeScreenId === screen.id 
                      ? "bg-primary text-white border-primary shadow-md" 
                      : "bg-white text-outline border-surface-container hover:border-primary/50"
                  )}
                  onClick={() => setActiveScreenId(screen.id)}
                >
                  <MonitorSmartphone className="w-3 h-3" />
                  <span>{screen.title}</span>
                  {screens.length > 1 && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteScreen(screen.id);
                      }}
                      className="ml-1 hover:text-white/80"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              ))}
              <button 
                onClick={addScreen}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold bg-white text-primary border border-dashed border-primary/50 hover:bg-primary/5 transition-all"
              >
                <Plus className="w-3 h-3" />
                <span>Add Screen</span>
              </button>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative w-[320px] h-[640px] bg-black rounded-[3rem] p-3 shadow-2xl ring-8 ring-surface-container-highest"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10"></div>
              <div className="w-full h-full bg-white rounded-[2.2rem] overflow-hidden flex flex-col relative">
                {/* Phone Header */}
                <div className="bg-primary text-white p-4 pt-8 flex items-center gap-3">
                  <ArrowLeft className="w-5 h-5" />
                  <div>
                    <h4 className="text-sm font-bold">Booking Request</h4>
                    <p className="text-[10px] opacity-80">WhatsApp Business</p>
                  </div>
                </div>

                {/* Phone Content (Droppable) */}
                <div 
                  ref={setDroppableRef}
                  className="flex-1 p-4 space-y-4 overflow-y-auto no-scrollbar"
                >
                  <SortableContext items={screenComponents.map(c => c.id)} strategy={verticalListSortingStrategy}>
                    <AnimatePresence>
                      {screenComponents.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-outline opacity-40 border-2 border-dashed border-outline-variant rounded-2xl p-8 text-center">
                          <Plus className="w-8 h-8 mb-2" />
                          <p className="text-xs font-bold uppercase tracking-widest">Drag components here</p>
                        </div>
                      ) : (
                        screenComponents.map((comp) => (
                          <SortableFlowComponent 
                            key={comp.id} 
                            component={comp} 
                            isSelected={selectedId === comp.id}
                            onClick={() => setSelectedId(comp.id)}
                            onDelete={() => deleteComponent(comp.id)}
                          />
                        ))
                      )}
                    </AnimatePresence>
                  </SortableContext>
                </div>
              </div>
            </motion.div>

            <button className="absolute bottom-10 right-10 glass-panel ambient-shadow px-6 py-3 rounded-full flex items-center gap-3 border border-white/20 hover:scale-105 transition-transform">
              <Eye className="text-primary w-5 h-5" />
              <span className="text-sm font-bold text-primary">Live Preview</span>
            </button>
          </main>

          {/* Right Sidebar (Properties Panel) */}
          <aside className="w-80 bg-surface-container-low border-l border-surface-container h-full flex flex-col">
            <div className="p-6 overflow-y-auto no-scrollbar flex-1">
              <AnimatePresence mode="wait">
                {selectedComponent ? (
                  <motion.div 
                    key={selectedComponent.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary-fixed p-2 rounded-lg">
                          <Settings className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold font-headline">Component Settings</h2>
                          <span className="text-[10px] text-outline">
                            {selectedComponent.label} • ID: {selectedComponent.id}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => deleteComponent(selectedComponent.id)}
                        className="p-2 text-error hover:bg-error-container rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-6">
                      {/* General Attributes */}
                      <div className="space-y-3">
                        <h3 className="text-[10px] font-bold text-outline uppercase tracking-widest border-b border-surface-container pb-1">General Attributes</h3>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase">ID</label>
                          <input 
                            className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary outline-none" 
                            type="text" 
                            value={selectedComponent.id}
                            readOnly
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase">Type</label>
                          <input 
                            className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary outline-none" 
                            readOnly 
                            type="text" 
                            value={selectedComponent.type}
                          />
                        </div>
                        <div className="flex items-center justify-between py-1">
                          <span className="text-xs font-medium">Visible</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-outline italic">{selectedComponent.props.visible ? "true" : "false"}</span>
                            <div 
                              onClick={() => updateComponentProps(selectedComponent.id, { visible: !selectedComponent.props.visible })}
                              className={cn(
                                "w-8 h-4 rounded-full relative cursor-pointer transition-colors",
                                selectedComponent.props.visible ? "bg-primary" : "bg-outline-variant"
                              )}
                            >
                              <div className={cn(
                                "absolute top-1 w-2 h-2 bg-white rounded-full transition-all",
                                selectedComponent.props.visible ? "right-1" : "left-1"
                              )} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dynamic Content Fields */}
                      <div className="space-y-3">
                        <h3 className="text-[10px] font-bold text-outline uppercase tracking-widest border-b border-surface-container pb-1">Content & Logic</h3>
                        
                        {/* Text/Heading Content */}
                        {(selectedComponent.type === "Text" || selectedComponent.type === "Heading" || selectedComponent.type === "Subheading" || selectedComponent.type === "Body" || selectedComponent.type === "Caption") && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Content</label>
                              <textarea 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary h-20 resize-none outline-none"
                                value={selectedComponent.props.text}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { text: e.target.value })}
                              />
                            </div>
                            {(selectedComponent.type === "Text" || selectedComponent.type === "Body" || selectedComponent.type === "Caption") && (
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Font Weight</label>
                                  <select 
                                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                    value={selectedComponent.props.fontWeight || "normal"}
                                    onChange={(e) => updateComponentProps(selectedComponent.id, { fontWeight: e.target.value })}
                                  >
                                    <option value="normal">Normal</option>
                                    <option value="bold">Bold</option>
                                  </select>
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Font Style</label>
                                  <select 
                                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                    value={selectedComponent.props.fontStyle || "normal"}
                                    onChange={(e) => updateComponentProps(selectedComponent.id, { fontStyle: e.target.value })}
                                  >
                                    <option value="normal">Normal</option>
                                    <option value="italic">Italic</option>
                                  </select>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Input Labels */}
                        {(selectedComponent.type.includes("Input") || selectedComponent.type.includes("Picker") || selectedComponent.type.includes("Group") || selectedComponent.type === "Dropdown" || selectedComponent.type === "Switch" || selectedComponent.type === "OptIn") && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Name (Internal Reference)</label>
                              <input 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                                placeholder="e.g. nome_exame"
                                value={selectedComponent.props.name || ""}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { name: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Label</label>
                              <input 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                                value={selectedComponent.props.label}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { label: e.target.value })}
                              />
                            </div>

                            {/* New properties for Inputs */}
                            {(selectedComponent.type === "TextInput" || selectedComponent.type === "TextArea") && (
                              <>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Placeholder</label>
                                  <input 
                                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                    value={selectedComponent.props.placeholder || ""}
                                    onChange={(e) => updateComponentProps(selectedComponent.id, { placeholder: e.target.value })}
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-on-surface-variant uppercase">Min Length</label>
                                    <input 
                                      type="number"
                                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                      value={selectedComponent.props.minLength || ""}
                                      onChange={(e) => updateComponentProps(selectedComponent.id, { minLength: parseInt(e.target.value) || undefined })}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-on-surface-variant uppercase">Max Length</label>
                                    <input 
                                      type="number"
                                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                      value={selectedComponent.props.maxLength || ""}
                                      onChange={(e) => updateComponentProps(selectedComponent.id, { maxLength: parseInt(e.target.value) || undefined })}
                                    />
                                  </div>
                                </div>
                              </>
                            )}
                            
                            {(selectedComponent.type === "TextInput" || selectedComponent.type === "TextArea" || selectedComponent.type === "Dropdown" || selectedComponent.type === "CheckboxGroup" || selectedComponent.type === "RadioButtons" || selectedComponent.type === "DatePicker" || selectedComponent.type === "PhotoPicker") && (
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-on-surface-variant uppercase">Helper Text</label>
                                <input 
                                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                  value={selectedComponent.props.helperText || ""}
                                  onChange={(e) => updateComponentProps(selectedComponent.id, { helperText: e.target.value })}
                                />
                              </div>
                            )}

                            {/* Required Toggle */}
                            {(selectedComponent.type.includes("Input") || selectedComponent.type.includes("Picker") || selectedComponent.type.includes("Group") || selectedComponent.type === "Dropdown" || selectedComponent.type === "Switch" || selectedComponent.type === "OptIn") && (
                              <div className="flex items-center justify-between py-1">
                                <span className="text-xs font-medium">Required</span>
                                <div 
                                  onClick={() => updateComponentProps(selectedComponent.id, { required: !selectedComponent.props.required })}
                                  className={cn(
                                    "w-8 h-4 rounded-full relative cursor-pointer transition-colors",
                                    selectedComponent.props.required ? "bg-primary" : "bg-outline-variant"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-2 h-2 bg-white rounded-full transition-all",
                                    selectedComponent.props.required ? "right-1" : "left-1"
                                  )} />
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* PhotoPicker specific */}
                        {selectedComponent.type === "PhotoPicker" && (
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Min Photos</label>
                              <input 
                                type="number"
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                value={selectedComponent.props.minPhotos || 1}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { minPhotos: parseInt(e.target.value) })}
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Max Photos</label>
                              <input 
                                type="number"
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                value={selectedComponent.props.maxPhotos || 2}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { maxPhotos: parseInt(e.target.value) })}
                              />
                            </div>
                          </div>
                        )}
                        {/* TextInput specific: input-type */}
                        {selectedComponent.type === "TextInput" && (
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-on-surface-variant uppercase">Input Type</label>
                            <select 
                              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                              value={selectedComponent.props.inputType || "text"}
                              onChange={(e) => updateComponentProps(selectedComponent.id, { inputType: e.target.value })}
                            >
                              <option value="text">Text</option>
                              <option value="number">Number</option>
                              <option value="email">Email</option>
                              <option value="phone">Phone</option>
                              <option value="password">Password</option>
                            </select>
                          </div>
                        )}

                        {/* Selection components: data-source */}
                        {(selectedComponent.type === "Dropdown" || selectedComponent.type === "RadioButtons" || selectedComponent.type === "CheckboxGroup") && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Data Source (e.g., ${"{"}data.items{"}"})</label>
                              <input 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                placeholder="Leave empty for manual options"
                                value={selectedComponent.props.dataSource || ""}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { dataSource: e.target.value })}
                              />
                            </div>
                            {(selectedComponent.type === "Dropdown" || selectedComponent.type === "RadioButtons") && (
                              <div className="flex items-center justify-between py-1">
                                <span className="text-xs font-medium">Trigger Data Exchange on Select</span>
                                <div 
                                  onClick={() => updateComponentProps(selectedComponent.id, { triggerDataExchange: !selectedComponent.props.triggerDataExchange })}
                                  className={cn(
                                    "w-8 h-4 rounded-full relative cursor-pointer transition-colors",
                                    selectedComponent.props.triggerDataExchange ? "bg-primary" : "bg-outline-variant"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-2 h-2 bg-white rounded-full transition-all",
                                    selectedComponent.props.triggerDataExchange ? "right-1" : "left-1"
                                  )} />
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Image/Video Source */}
                        {(selectedComponent.type === "Image" || selectedComponent.type === "Video") && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">
                                {selectedComponent.type === "Image" ? "Image URL / Base64" : "Video URL"}
                              </label>
                              <textarea 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-[10px] font-mono p-2 focus:ring-1 focus:ring-primary h-24 resize-none outline-none"
                                value={selectedComponent.props.src}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { src: e.target.value })}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {selectedComponent.type === "Image" && (
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Height</label>
                                  <input 
                                    type="number"
                                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                    value={selectedComponent.props.height || 200}
                                    onChange={(e) => updateComponentProps(selectedComponent.id, { height: parseInt(e.target.value) })}
                                  />
                                </div>
                              )}
                              {selectedComponent.type === "Image" && (
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Scale Type</label>
                                  <select 
                                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                    value={selectedComponent.props.scaleType || "cover"}
                                    onChange={(e) => updateComponentProps(selectedComponent.id, { scaleType: e.target.value })}
                                  >
                                    <option value="cover">Cover</option>
                                    <option value="contain">Contain</option>
                                  </select>
                                </div>
                              )}
                              {selectedComponent.type === "Video" && (
                                <div className="space-y-2">
                                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Aspect Ratio</label>
                                  <select 
                                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                    value={selectedComponent.props.aspectRatio || ""}
                                    onChange={(e) => updateComponentProps(selectedComponent.id, { aspectRatio: e.target.value })}
                                  >
                                    <option value="">None</option>
                                    <option value="1:1">1:1</option>
                                    <option value="4:3">4:3</option>
                                    <option value="16:9">16:9</option>
                                  </select>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Button/Link Label */}
                        {(selectedComponent.type === "Button" || selectedComponent.type === "Footer" || selectedComponent.type === "EmbeddedLink") && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">
                                {selectedComponent.type === "EmbeddedLink" ? "Link Text" : "Button Label"}
                              </label>
                              <input 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                                value={selectedComponent.type === "EmbeddedLink" ? selectedComponent.props.text : selectedComponent.props.label}
                                onChange={(e) => {
                                  if (selectedComponent.type === "EmbeddedLink") {
                                    updateComponentProps(selectedComponent.id, { text: e.target.value });
                                  } else {
                                    updateComponentProps(selectedComponent.id, { label: e.target.value });
                                  }
                                }}
                              />
                            </div>
                            {(selectedComponent.type === "Button" || selectedComponent.type === "Footer") && (
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-on-surface-variant uppercase">Enabled (Value or ${"{"}data.var{"}"})</label>
                                <input 
                                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                  placeholder="true, false or ${data.enabled}"
                                  value={selectedComponent.props.enabled === undefined ? "" : selectedComponent.props.enabled}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === "true") updateComponentProps(selectedComponent.id, { enabled: true });
                                    else if (val === "false") updateComponentProps(selectedComponent.id, { enabled: false });
                                    else updateComponentProps(selectedComponent.id, { enabled: val });
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Flow Navigation (Buttons and Links) */}
                      {(selectedComponent.type === "Button" || selectedComponent.type === "Footer" || selectedComponent.type === "EmbeddedLink") && (
                        <div className="space-y-3">
                          <h3 className="text-[10px] font-bold text-outline uppercase tracking-widest border-b border-surface-container pb-1">Flow Navigation</h3>
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase">On Click Action</label>
                          <div className="grid grid-cols-5 gap-1">
                            <button 
                              onClick={() => updateComponentProps(selectedComponent.id, { action: "navigate" })}
                              className={cn(
                                "py-2 px-1 rounded-lg text-[9px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                                selectedComponent.props.action === "navigate" ? "bg-primary text-white" : "bg-surface-container-high text-on-surface"
                              )}
                            >
                              <Send className="w-3 h-3" /> Navigate
                            </button>
                            <button 
                              onClick={() => updateComponentProps(selectedComponent.id, { action: "data_exchange" })}
                              className={cn(
                                "py-2 px-1 rounded-lg text-[9px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                                selectedComponent.props.action === "data_exchange" ? "bg-primary text-white" : "bg-surface-container-high text-on-surface"
                              )}
                            >
                              <Copy className="w-3 h-3" /> Exchange
                            </button>
                            <button 
                              onClick={() => updateComponentProps(selectedComponent.id, { action: "complete" })}
                              className={cn(
                                "py-2 px-1 rounded-lg text-[9px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                                selectedComponent.props.action === "complete" ? "bg-primary text-white" : "bg-surface-container-high text-on-surface"
                              )}
                            >
                              <CheckCircle className="w-3 h-3" /> Complete
                            </button>
                            <button 
                              onClick={() => updateComponentProps(selectedComponent.id, { action: "open_url" })}
                              className={cn(
                                "py-2 px-1 rounded-lg text-[9px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                                selectedComponent.props.action === "open_url" ? "bg-primary text-white" : "bg-surface-container-high text-on-surface"
                              )}
                            >
                              <ExternalLink className="w-3 h-3" /> Open URL
                            </button>
                            <button 
                              onClick={() => updateComponentProps(selectedComponent.id, { action: "back" })}
                              className={cn(
                                "py-2 px-1 rounded-lg text-[9px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                                selectedComponent.props.action === "back" ? "bg-primary text-white" : "bg-surface-container-high text-on-surface"
                              )}
                            >
                              <Undo2 className="w-3 h-3" /> Back
                            </button>
                          </div>
                          
                          {selectedComponent.props.action === "navigate" && (
                            <div className="space-y-2 mt-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Target Screen</label>
                              <div className="relative">
                                <select 
                                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 pr-8 appearance-none focus:ring-1 focus:ring-primary outline-none"
                                  value={selectedComponent.props.target}
                                  onChange={(e) => updateComponentProps(selectedComponent.id, { target: e.target.value })}
                                >
                                  {screens.map(s => (
                                    <option key={s.id} value={s.id}>{s.title}</option>
                                  ))}
                                </select>
                                <ChevronsUpDown className="absolute right-2 top-1/2 -translate-y-1/2 text-outline pointer-events-none w-4 h-4" />
                              </div>
                            </div>
                          )}

                          {selectedComponent.props.action === "open_url" && (
                            <div className="space-y-2 mt-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">URL</label>
                              <input 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none"
                                placeholder="https://example.com"
                                value={selectedComponent.props.url || ""}
                                onChange={(e) => updateComponentProps(selectedComponent.id, { url: e.target.value })}
                              />
                            </div>
                          )}

                          {(selectedComponent.props.action === "navigate" || selectedComponent.props.action === "data_exchange" || selectedComponent.props.action === "complete") && (
                            <div className="space-y-2 mt-2">
                              <label className="text-[10px] font-bold text-on-surface-variant uppercase">Action Payload (JSON)</label>
                              <textarea 
                                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-[10px] font-mono p-2 focus:ring-1 focus:ring-primary h-24 resize-none outline-none"
                                value={JSON.stringify(selectedComponent.props.payload || {}, null, 2)}
                                onChange={(e) => {
                                  try {
                                    const parsed = JSON.parse(e.target.value);
                                    updateComponentProps(selectedComponent.id, { payload: parsed });
                                  } catch (err) {}
                                }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <div className="p-6 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <MonitorSmartphone className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold font-headline text-on-surface">Screen Settings</h2>
                        <p className="text-[10px] text-outline uppercase tracking-widest font-bold">Active: {activeScreenId}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">Screen ID (Alphabets & Underscores only)</label>
                        <input 
                          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary outline-none font-mono" 
                          type="text" 
                          value={activeScreen.id}
                          onChange={(e) => updateScreenId(activeScreenId, e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">Screen Title</label>
                        <input 
                          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary focus:border-primary outline-none" 
                          type="text" 
                          value={activeScreen.title}
                          onChange={(e) => updateScreenTitle(activeScreenId, e.target.value)}
                        />
                      </div>

                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs font-medium">Terminal Screen</span>
                        <div 
                          onClick={() => setScreens(prev => prev.map(s => s.id === activeScreenId ? { ...s, terminal: !s.terminal } : s))}
                          className={cn(
                            "w-8 h-4 rounded-full relative cursor-pointer transition-colors",
                            activeScreen.terminal ? "bg-primary" : "bg-outline-variant"
                          )}
                        >
                          <div className={cn(
                            "absolute top-1 w-2 h-2 bg-white rounded-full transition-all",
                            activeScreen.terminal ? "right-1" : "left-1"
                          )} />
                        </div>
                      </div>

                      {activeScreen.terminal && (
                        <div className="flex items-center justify-between py-1 animate-in fade-in slide-in-from-top-1">
                          <span className="text-xs font-medium">Success Status</span>
                          <div 
                            onClick={() => setScreens(prev => prev.map(s => s.id === activeScreenId ? { ...s, success: !s.success } : s))}
                            className={cn(
                              "w-8 h-4 rounded-full relative cursor-pointer transition-colors",
                              activeScreen.success !== false ? "bg-primary" : "bg-outline-variant"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-2 h-2 bg-white rounded-full transition-all",
                              activeScreen.success !== false ? "right-1" : "left-1"
                            )} />
                          </div>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">Routing (Next Screens, comma separated)</label>
                        <input 
                          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-xs p-2 focus:ring-1 focus:ring-primary outline-none" 
                          placeholder="e.g. SCREEN_2, SCREEN_EXPIRADO"
                          value={activeScreen.routing?.join(", ") || ""}
                          onChange={(e) => {
                            const routing = e.target.value.split(",").map(s => s.trim()).filter(Boolean);
                            setScreens(prev => prev.map(s => s.id === activeScreenId ? { ...s, routing } : s));
                          }}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase">Data Schema (JSON)</label>
                          <Info className="w-3 h-3 text-outline cursor-help" title="Define the data properties for this screen" />
                        </div>
                        <textarea 
                          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg text-[10px] font-mono p-2 focus:ring-1 focus:ring-primary h-40 resize-none outline-none"
                          value={JSON.stringify(activeScreen.data, null, 2)}
                          onChange={(e) => {
                            try {
                              const parsed = JSON.parse(e.target.value);
                              setScreens(prev => prev.map(s => s.id === activeScreenId ? { ...s, data: parsed } : s));
                            } catch (err) {
                              // Silently fail on invalid JSON while typing
                            }
                          }}
                        />
                      </div>

                      <div className="p-4 bg-surface-container-low rounded-2xl border border-outline-variant/50">
                        <p className="text-[11px] text-outline leading-relaxed italic">
                          This screen will be identified as <span className="font-mono font-bold text-primary">{activeScreenId}</span> in the generated JSON routing.
                        </p>
                      </div>
                    </div>

                    <div className="pt-8 flex flex-col items-center justify-center text-outline opacity-40 text-center">
                      <Settings className="w-8 h-8 mb-2" />
                      <p className="text-[10px] font-bold uppercase tracking-widest leading-tight">Select a component<br/>to edit its properties</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-6 border-t border-surface-container flex flex-col gap-3">
              <div className="flex gap-3">
                <button 
                  onClick={generateDataObject}
                  className="flex-1 bg-surface-container-highest py-3 rounded-xl font-bold text-xs hover:bg-surface-dim transition-colors flex items-center justify-center"
                >
                  <Database className="w-4 h-4 mr-1" /> Data Object
                </button>
                <button 
                  onClick={generateFlowJson}
                  className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-xs ambient-shadow active:scale-95 transition-all flex items-center justify-center"
                >
                  <Code className="w-4 h-4 mr-1" /> Generate JSON
                </button>
              </div>
              <button 
                onClick={() => setIsImportModalOpen(true)}
                className="w-full bg-surface-container-highest py-3 rounded-xl font-bold text-xs hover:bg-surface-dim transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" /> Import JSON
              </button>
            </div>
          </aside>
        </div>

        {/* Data Object Modal */}
      {isDataObjectModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-outline-variant">
            <div className="p-6 border-b border-outline-variant flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Database className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-xl font-bold">Data Object Population</h2>
              </div>
              <button 
                onClick={() => setIsDataObjectModalOpen(false)}
                className="p-2 hover:bg-surface-container-high rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-6">
              <pre className="bg-surface-container-low p-6 rounded-2xl text-xs font-mono overflow-x-auto border border-outline-variant leading-relaxed">
                {dataObjectJson}
              </pre>
            </div>
            <div className="p-6 border-t border-outline-variant flex justify-end gap-3">
              <button 
                onClick={() => setIsDataObjectModalOpen(false)}
                className="px-6 py-2 rounded-xl text-sm font-bold hover:bg-surface-container-high transition-colors"
              >
                Close
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(dataObjectJson);
                }}
                className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
              >
                Copy to Clipboard
              </button>
            </div>
          </div>
        </div>
      )}
        {/* Import JSON Modal */}
        <AnimatePresence>
          {isImportModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsImportModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
              >
                <div className="p-6 border-b border-surface-container flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-on-surface">Import Flow JSON</h2>
                      <p className="text-xs text-outline">Paste a Meta WhatsApp Flows JSON to edit</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsImportModalOpen(false)}
                    className="w-10 h-10 rounded-full hover:bg-surface-container transition-colors flex items-center justify-center text-outline"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 bg-surface-container-lowest">
                  <textarea 
                    className={cn(
                      "w-full h-full min-h-[300px] bg-surface-container-low p-4 rounded-2xl font-mono text-xs outline-none border resize-none",
                      importError ? "border-destructive focus:ring-destructive" : "border-surface-container focus:ring-primary"
                    )}
                    placeholder='Paste your JSON here (e.g., { "version": "2.1", "screens": [...] })'
                    value={importJsonText}
                    onChange={(e) => {
                      setImportJsonText(e.target.value);
                      if (importError) setImportError(null);
                    }}
                  />
                  {importError && (
                    <div className="mt-3 flex items-center gap-2 text-destructive text-xs font-bold">
                      <AlertCircle className="w-4 h-4" />
                      {importError}
                    </div>
                  )}
                </div>

                <div className="p-6 border-t border-surface-container flex gap-3">
                  <button 
                    onClick={() => setIsImportModalOpen(false)}
                    className="flex-1 bg-surface-container-highest py-3 rounded-xl font-bold text-xs hover:bg-surface-dim transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={importFlowJson}
                    className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-xs ambient-shadow active:scale-95 transition-all"
                  >
                    Import & Render
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isJsonModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsJsonModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
              >
                <div className="p-6 border-b border-surface-container flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Code className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-on-surface">Flow JSON Output</h2>
                      <p className="text-xs text-outline">Meta WhatsApp Flows compatible JSON</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsJsonModalOpen(false)}
                    className="w-10 h-10 rounded-full hover:bg-surface-container transition-colors flex items-center justify-center text-outline"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 bg-surface-container-lowest">
                  <pre className="text-xs font-mono text-teal-900 bg-surface-container-low p-4 rounded-2xl overflow-x-auto border border-surface-container">
                    {generatedJson}
                  </pre>
                </div>

                <div className="p-6 border-t border-surface-container flex gap-3">
                  <button 
                    onClick={copyToClipboard}
                    className="flex-1 bg-surface-container-highest py-3 rounded-xl font-bold text-xs hover:bg-surface-dim transition-colors flex items-center justify-center gap-2"
                  >
                    <Copy className="w-4 h-4" /> Copy JSON
                  </button>
                  <button 
                    onClick={() => setIsJsonModalOpen(false)}
                    className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-xs ambient-shadow active:scale-95 transition-all"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeLibItem ? (
            <div className="bg-white p-3 rounded-xl shadow-2xl border-2 border-primary flex flex-col items-center justify-center w-24 opacity-90 scale-110">
              <activeLibItem.icon className="text-primary w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold">{activeLibItem.label}</span>
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}
