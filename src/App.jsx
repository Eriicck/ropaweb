import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ShoppingBag, X, ArrowRight, MapPin, Menu, Search, 
  Instagram, Twitter, Facebook, Plus, Minus, Check, 
  ArrowUpRight, Box, Truck, ShieldCheck, ChevronLeft, ChevronRight,
  Store, User, Phone, FileText, Ruler, Info, ZoomIn
} from 'lucide-react';

// --- CONFIGURACIÓN Y DATOS ---

const SHOP_NAME = "STREET_CULT";
const WHATSAPP_NUMBER = "5491124952866"; 

const CATEGORIES = ["Todos", "Hombres", "Mujer", "Niños", "Accesorios"];

const BASE_PRODUCTS = [
  // HOMBRES
  {
    id: 101,
    name: "Oversized Heavy Hoodie",
    price: 85000,
    category: "Hombres",
    type: "superior", // Para guía de talles
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1000&auto=format&fit=crop",
    description: "Hoodie pesado 400gsm. Corte boxy fit industrial.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Grey"]
  },
  {
    id: 102,
    name: "Cargo Tech Pant",
    price: 72000,
    category: "Hombres",
    type: "inferior",
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=1000&auto=format&fit=crop",
    description: "Pantalón táctico ripstop con múltiples bolsillos.",
    sizes: ["38", "40", "42", "44"],
    colors: ["Olive", "Black"]
  },
  {
    id: 103,
    name: "Graphic Tee 'Chaos'",
    price: 35000,
    category: "Hombres",
    type: "superior",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop",
    description: "Algodón peinado con estampa puff de alta densidad.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Black"]
  },
  {
    id: 104,
    name: "Cyber Puffer Jacket",
    price: 150000,
    category: "Hombres",
    type: "superior",
    image: "https://images.unsplash.com/photo-1605908502724-9093a79a1b39?q=80&w=1000&auto=format&fit=crop",
    description: "Campera térmica impermeable con acabado metálico.",
    sizes: ["M", "L", "XL"],
    colors: ["Silver", "Black"]
  },
  // MUJER
  {
    id: 201,
    name: "Crop Top Technical",
    price: 32000,
    category: "Mujer",
    type: "superior",
    image: "https://images.unsplash.com/photo-1485230946387-43302e51e95f?q=80&w=1000&auto=format&fit=crop",
    description: "Top deportivo de alta sujeción con cortes asimétricos.",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Black", "Neon Yellow"]
  },
  {
    id: 202,
    name: "Wide Leg Denim 90s",
    price: 78000,
    category: "Mujer",
    type: "inferior",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1000&auto=format&fit=crop",
    description: "Jean tiro alto corte wide leg. Denim rígido 14oz.",
    sizes: ["34", "36", "38", "40"],
    colors: ["Blue", "Black"]
  },
  {
    id: 203,
    name: "Oversized Blazer",
    price: 95000,
    category: "Mujer",
    type: "superior",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1000&auto=format&fit=crop",
    description: "Sastrería urbana desestructurada. Hombreras marcadas.",
    sizes: ["S", "M", "L"],
    colors: ["Charcoal", "Black"]
  },
  {
    id: 204,
    name: "Biker Shorts Core",
    price: 28000,
    category: "Mujer",
    type: "inferior",
    image: "https://images.unsplash.com/photo-1550614000-4b9519e02a48?q=80&w=1000&auto=format&fit=crop",
    description: "Calza corta ciclista. Lycra dupont opaca.",
    sizes: ["S", "M", "L"],
    colors: ["Black"]
  },
  // NIÑOS
  {
    id: 301,
    name: "Mini Hoodie Essentials",
    price: 45000,
    category: "Niños",
    type: "superior",
    image: "https://images.unsplash.com/photo-1519238263496-6362d7e30d83?q=80&w=1000&auto=format&fit=crop",
    description: "Buzo con capucha para los más chicos. Algodón hipoalergénico.",
    sizes: ["4", "6", "8", "10", "12"],
    colors: ["Grey", "Yellow"]
  },
  {
    id: 302,
    name: "Kids Jogger Fleece",
    price: 38000,
    category: "Niños",
    type: "inferior",
    image: "https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=1000&auto=format&fit=crop",
    description: "Pantalón de jogging resistente para jugar.",
    sizes: ["4", "6", "8", "10"],
    colors: ["Black", "Navy"]
  },
  // ACCESORIOS / CALZADO (Simulado)
  {
    id: 401,
    name: "Tactical Sneakers",
    price: 120000,
    category: "Hombres",
    type: "calzado",
    image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=1000&auto=format&fit=crop",
    description: "Zapatillas urbanas con suela de alto impacto.",
    sizes: ["39", "40", "41", "42", "43", "44"],
    colors: ["Black", "White"]
  },
  {
    id: 402,
    name: "Bucket Hat Nylon",
    price: 22000,
    category: "Accesorios",
    type: "accesorios",
    image: "https://images.unsplash.com/photo-1622445275463-afa2ab738c34?q=80&w=1000&auto=format&fit=crop",
    description: "Sombrero piluso impermeable.",
    sizes: ["S/M", "L/XL"],
    colors: ["Black", "Yellow"]
  }
];

const PRODUCTS = [
  ...BASE_PRODUCTS,
  ...BASE_PRODUCTS.map(p => ({...p, id: p.id + 1000, name: p.name + " V2"})),
  ...BASE_PRODUCTS.map(p => ({...p, id: p.id + 2000, name: p.name + " Ltd"}))
].sort(() => Math.random() - 0.5);

// --- COMPONENTES VISUALES ---

const UrbanGridBackground = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width, height;
    let lines = [];
    const gap = 50;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initLines();
    };

    const initLines = () => {
      lines = [];
      for(let x = 0; x < width; x += gap) lines.push({ x, y: 0, type: 'v', offset: Math.random() * 100 });
      for(let y = 0; y < height; y += gap) lines.push({ x: 0, y, type: 'h', offset: Math.random() * 100 });
    };

    const draw = () => {
      ctx.fillStyle = 'rgba(5, 5, 5, 0.4)'; 
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 1;
      const time = Date.now() * 0.001;

      lines.forEach(line => {
        ctx.beginPath();
        const alpha = (Math.sin(time + line.offset) + 1) / 2 * 0.15;
        ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`; 

        if(line.type === 'v') {
          ctx.moveTo(line.x, 0);
          ctx.lineTo(line.x, height);
        } else {
          ctx.moveTo(0, line.y);
          ctx.lineTo(width, line.y);
        }
        ctx.stroke();
      });
      animationFrameId = requestAnimationFrame(draw);
    };
    window.addEventListener('resize', resize);
    resize();
    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-40" />;
};

const Marquee = ({ text }) => (
  <div className="bg-yellow-400 text-black overflow-hidden py-2 whitespace-nowrap border-y border-black relative z-20">
    <div className="animate-marquee inline-block">
      {[...Array(10)].map((_, i) => (
        <span key={i} className="text-sm font-bold uppercase tracking-widest mx-4">
          {text} •
        </span>
      ))}
    </div>
    <style>{`
      .animate-marquee { animation: marquee 20s linear infinite; }
      @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
    `}</style>
  </div>
);

// --- COMPONENTE DE BUSQUEDA ---
const SearchOverlay = ({ isOpen, onClose, products, onProductSelect }) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
    if(!isOpen) setQuery(""); 
  }, [isOpen]);

  const filteredResults = useMemo(() => {
    if (!query) return [];
    return products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) || 
      p.category.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6); 
  }, [query, products]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-black/95 backdrop-blur-md animate-fade-in">
      <div className="flex items-center justify-between p-6 border-b border-zinc-800">
         <span className="text-yellow-400 text-xs font-bold uppercase tracking-widest">Buscador</span>
         <button onClick={onClose} className="text-white hover:text-yellow-400 transition-colors">
           <X size={32} strokeWidth={1.5} />
         </button>
      </div>
      <div className="w-full max-w-4xl mx-auto px-6 mt-12">
        <input 
          ref={inputRef}
          type="text" 
          placeholder="BUSCAR..." 
          className="w-full bg-transparent border-b-2 border-zinc-800 text-4xl md:text-6xl font-black text-white uppercase placeholder:text-zinc-700 focus:border-yellow-400 outline-none py-4 transition-colors"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="w-full max-w-4xl mx-auto px-6 mt-12 overflow-y-auto pb-20">
        {query && filteredResults.length === 0 && (
          <p className="text-zinc-500 text-sm uppercase tracking-widest">No se encontraron productos.</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResults.map(product => (
            <div 
              key={product.id}
              onClick={() => onProductSelect(product)}
              className="flex gap-4 p-4 border border-zinc-800 hover:border-yellow-400/50 hover:bg-zinc-900/50 cursor-pointer transition-all group"
            >
               <img src={product.image} alt={product.name} className="w-16 h-20 object-cover bg-zinc-800" />
               <div className="flex flex-col justify-center">
                 <h4 className="text-white font-bold text-sm uppercase tracking-wider group-hover:text-yellow-400 transition-colors">{product.name}</h4>
                 <p className="text-zinc-500 text-xs uppercase mt-1">{product.category}</p>
                 <span className="text-white font-mono text-sm mt-1 font-bold">${product.price.toLocaleString()}</span>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SizeGuideModal = ({ isOpen, onClose, initialTab = "superior" }) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  
  if (!isOpen) return null;

  const tabs = [
    { id: "superior", label: "Superior" },
    { id: "inferior", label: "Inferior" },
    { id: "calzado", label: "Calzado" }
  ];

  const renderContent = () => {
    switch(activeTab) {
      case "superior":
        return (
          <div className="flex flex-col md:flex-row gap-8 animate-fade-in">
             <div className="w-full md:w-1/2">
               <div className="aspect-[4/5] bg-zinc-100 relative overflow-hidden border border-zinc-200 mb-4">
                 <img 
                   src="https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&q=80&w=800" 
                   className="w-full h-full object-cover mix-blend-multiply opacity-90" 
                   alt="Referencia Superior"
                 />
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                   <div className="w-2/3 border-t-2 border-yellow-400 absolute top-1/3 left-1/6"><span className="bg-yellow-400 text-black text-[9px] font-bold px-1 absolute -top-2 left-1/2 -translate-x-1/2">PECHO</span></div>
                   <div className="h-1/2 border-l-2 border-yellow-400 absolute top-1/4 right-1/4"><span className="bg-yellow-400 text-black text-[9px] font-bold px-1 absolute top-1/2 -left-2 -translate-x-full -translate-y-1/2">LARGO</span></div>
                 </div>
               </div>
               <p className="text-xs text-zinc-500 text-center uppercase">Las medidas son aproximadas y pueden variar según el calce.</p>
             </div>
             <div className="w-full md:w-1/2">
               <h3 className="font-bold uppercase mb-4 text-black">Remeras / Hoodies / Camperas</h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-xs font-medium text-left">
                   <thead className="bg-zinc-100 uppercase text-zinc-500">
                     <tr>
                       <th className="p-3">Talle</th>
                       <th className="p-3">Pecho (cm)</th>
                       <th className="p-3">Largo (cm)</th>
                       <th className="p-3">Manga (cm)</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-zinc-100">
                     <tr><td className="p-3 font-bold">S</td><td>52</td><td>70</td><td>62</td></tr>
                     <tr><td className="p-3 font-bold">M</td><td>54</td><td>72</td><td>63</td></tr>
                     <tr><td className="p-3 font-bold">L</td><td>56</td><td>74</td><td>64</td></tr>
                     <tr><td className="p-3 font-bold">XL</td><td>58</td><td>76</td><td>65</td></tr>
                     <tr><td className="p-3 font-bold">XXL</td><td>60</td><td>78</td><td>66</td></tr>
                   </tbody>
                 </table>
               </div>
             </div>
          </div>
        );
      case "inferior":
        return (
          <div className="flex flex-col md:flex-row gap-8 animate-fade-in">
             <div className="w-full md:w-1/2">
               <div className="aspect-[4/5] bg-zinc-100 relative overflow-hidden border border-zinc-200 mb-4">
                 <img 
                   src="https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?auto=format&fit=crop&q=80&w=800" 
                   className="w-full h-full object-cover mix-blend-multiply opacity-90" 
                   alt="Referencia Inferior"
                 />
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-1/2 border-t-2 border-yellow-400 absolute top-1/4 left-1/4"><span className="bg-yellow-400 text-black text-[9px] font-bold px-1 absolute -top-2 left-1/2 -translate-x-1/2">CINTURA</span></div>
                    <div className="h-2/3 border-l-2 border-yellow-400 absolute top-1/4 right-1/3"><span className="bg-yellow-400 text-black text-[9px] font-bold px-1 absolute top-1/2 -left-2 -translate-x-full -translate-y-1/2">LARGO</span></div>
                 </div>
               </div>
             </div>
             <div className="w-full md:w-1/2">
               <h3 className="font-bold uppercase mb-4 text-black">Pantalones / Jeans / Shorts</h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-xs font-medium text-left">
                   <thead className="bg-zinc-100 uppercase text-zinc-500">
                     <tr>
                       <th className="p-3">Talle</th>
                       <th className="p-3">Cintura (cm)</th>
                       <th className="p-3">Largo (cm)</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-zinc-100">
                     <tr><td className="p-3 font-bold">38 (S)</td><td>38-40</td><td>100</td></tr>
                     <tr><td className="p-3 font-bold">40 (M)</td><td>40-42</td><td>102</td></tr>
                     <tr><td className="p-3 font-bold">42 (L)</td><td>42-44</td><td>104</td></tr>
                     <tr><td className="p-3 font-bold">44 (XL)</td><td>44-46</td><td>106</td></tr>
                   </tbody>
                 </table>
               </div>
             </div>
          </div>
        );
      case "calzado":
        return (
          <div className="flex flex-col md:flex-row gap-8 animate-fade-in">
             <div className="w-full md:w-1/2">
               <div className="aspect-[4/5] bg-zinc-100 relative overflow-hidden border border-zinc-200 mb-4">
                 <img 
                   src="https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&q=80&w=800" 
                   className="w-full h-full object-cover mix-blend-multiply opacity-90" 
                   alt="Referencia Calzado"
                 />
                  <div className="absolute bottom-10 right-10 border-b-2 border-yellow-400 w-1/2"><span className="bg-yellow-400 text-black text-[9px] font-bold px-1 absolute bottom-1 left-1/2 -translate-x-1/2">PLANTILLA (CM)</span></div>
               </div>
             </div>
             <div className="w-full md:w-1/2">
               <h3 className="font-bold uppercase mb-4 text-black">Zapatillas / Borcegos</h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-xs font-medium text-left">
                   <thead className="bg-zinc-100 uppercase text-zinc-500">
                     <tr>
                       <th className="p-3">ARG</th>
                       <th className="p-3">US Men</th>
                       <th className="p-3">US Women</th>
                       <th className="p-3">CM</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-zinc-100">
                     <tr><td className="p-3 font-bold">38</td><td>6.5</td><td>8</td><td>24.5</td></tr>
                     <tr><td className="p-3 font-bold">39</td><td>7</td><td>8.5</td><td>25</td></tr>
                     <tr><td className="p-3 font-bold">40</td><td>7.5</td><td>9</td><td>25.5</td></tr>
                     <tr><td className="p-3 font-bold">41</td><td>8.5</td><td>10</td><td>26.5</td></tr>
                     <tr><td className="p-3 font-bold">42</td><td>9</td><td>10.5</td><td>27</td></tr>
                     <tr><td className="p-3 font-bold">43</td><td>10</td><td>11.5</td><td>28</td></tr>
                     <tr><td className="p-3 font-bold">44</td><td>11</td><td>12.5</td><td>29</td></tr>
                   </tbody>
                 </table>
               </div>
             </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white w-full max-w-3xl relative shadow-2xl flex flex-col max-h-[90vh] animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-zinc-100 rounded-full text-black z-10">
          <X size={20} />
        </button>
        
        <div className="p-6 border-b border-zinc-100">
          <h2 className="text-xl font-black uppercase tracking-tight text-black flex items-center gap-2">
            <Ruler size={20} className="text-yellow-400" /> Guía de Talles
          </h2>
        </div>

        <div className="flex border-b border-zinc-100">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${
                activeTab === tab.id 
                ? 'bg-black text-white' 
                : 'text-zinc-400 hover:text-black hover:bg-zinc-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

const Pagination = ({ itemsPerPage, totalItems, paginate, currentPage }) => {
  const pageNumbers = [];
  for (let i = 1; i <= Math.ceil(totalItems / itemsPerPage); i++) {
    pageNumbers.push(i);
  }
  if (pageNumbers.length <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-2 mt-16">
      <button 
        onClick={() => paginate(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 border border-zinc-800 text-white hover:border-yellow-400 hover:text-yellow-400 disabled:opacity-30 disabled:hover:text-white disabled:hover:border-zinc-800 transition-colors"
      >
        <ChevronLeft size={20} />
      </button>
      {pageNumbers.map(number => (
        <button
          key={number}
          onClick={() => paginate(number)}
          className={`w-10 h-10 flex items-center justify-center font-bold text-sm border transition-all ${
            currentPage === number 
              ? 'bg-yellow-400 text-black border-yellow-400' 
              : 'bg-transparent text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-white'
          }`}
        >
          {number}
        </button>
      ))}
      <button 
        onClick={() => paginate(currentPage + 1)}
        disabled={currentPage === pageNumbers.length}
        className="p-2 border border-zinc-800 text-white hover:border-yellow-400 hover:text-yellow-400 disabled:opacity-30 disabled:hover:text-white disabled:hover:border-zinc-800 transition-colors"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

const ProductCard = ({ product, onClick }) => (
  <div onClick={() => onClick(product)} className="group cursor-pointer flex flex-col h-full">
    <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900 border border-zinc-800 mb-4">
      <img 
        src={product.image} 
        alt={product.name}
        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ease-out"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
        <button className="bg-white text-black px-6 py-2 font-bold uppercase text-xs tracking-widest hover:bg-yellow-400 transition-colors translate-y-4 group-hover:translate-y-0 duration-300">
          Quick View
        </button>
      </div>
      {product.id < 105 && (
        <div className="absolute top-2 left-2">
          <span className="bg-yellow-400 text-black text-[10px] font-black px-2 py-1 uppercase tracking-wider">Hot</span>
        </div>
      )}
    </div>
    <div className="mt-auto">
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white group-hover:text-yellow-400 transition-colors truncate pr-2">{product.name}</h3>
        <span className="text-sm font-bold text-zinc-400 whitespace-nowrap">${product.price.toLocaleString()}</span>
      </div>
      <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">{product.category}</p>
    </div>
  </div>
);

// --- COMPONENTE ZOOM PARA IMAGEN DE PRODUCTO (NUEVO) ---
const ZoomImage = ({ src, alt }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setPosition({ x, y });
  };

  return (
    <div 
      className="w-full h-full relative overflow-hidden cursor-zoom-in group"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onMouseMove={handleMouseMove}
    >
      <img 
        src={src} 
        alt={alt} 
        className={`w-full h-full object-cover transition-transform duration-200 ease-out ${isHovering ? 'scale-150' : 'scale-100'}`}
        style={{
          transformOrigin: `${position.x}% ${position.y}%`
        }}
      />
      <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur p-2 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <ZoomIn size={20} />
      </div>
    </div>
  );
};

// --- MODAL DE PRODUCTO CORREGIDO (SCROLL FIX) ---
const ProductModal = ({ product, onClose, onAddToCart }) => {
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const itemType = product.type || "superior";

  const handleAdd = () => {
    if (!selectedSize) { setError('Selecciona un talle'); return; }
    if (!selectedColor) { setError('Selecciona un color'); return; }
    onAddToCart(product, selectedSize, selectedColor, quantity);
    // NOTA: Ya no cerramos el modal automáticamente, solo notificamos.
    // Si prefieres cerrarlo, descomenta la linea: onClose(); 
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
        <div className="absolute inset-0 bg-black/90 backdrop-blur-sm transition-opacity" onClick={onClose} />
        
        {/* CORRECCIÓN SCROLL: max-h-[90vh] y overflow-y-auto en el contenedor principal */}
        <div className="relative bg-zinc-950 w-full max-w-5xl max-h-[100vh] sm:max-h-[85vh] shadow-2xl flex flex-col sm:flex-row overflow-y-auto sm:overflow-hidden animate-slide-up sm:border sm:border-zinc-800">
          
          <button onClick={onClose} className="fixed sm:absolute top-4 right-4 z-50 p-2 bg-black/50 rounded-full text-white hover:bg-white hover:text-black transition-colors">
            <X size={20} />
          </button>

          {/* Columna Imagen */}
          <div className="w-full sm:w-1/2 h-[50vh] sm:h-full relative bg-zinc-900 shrink-0">
            <ZoomImage src={product.image} alt={product.name} />
          </div>

          {/* Columna Info (Con scroll propio en desktop) */}
          <div className="w-full sm:w-1/2 p-6 sm:p-10 flex flex-col overflow-y-auto bg-zinc-950">
            <div className="mb-6">
              <span className="text-yellow-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 block">Colección 2025</span>
              <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tighter mb-2 leading-none">{product.name}</h2>
              <p className="text-xl text-zinc-300 font-mono mb-4">${product.price.toLocaleString()}</p>
              <p className="text-sm text-zinc-500 leading-relaxed">{product.description}</p>
            </div>

            <div className="space-y-6 mb-8">
              <div>
                <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-widest mb-3 block">Color</span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => { setSelectedColor(color); setError(''); }}
                      className={`px-4 py-2 text-[10px] font-bold uppercase border transition-all ${
                        selectedColor === color 
                        ? 'border-yellow-400 text-yellow-400 bg-yellow-400/10' 
                        : 'border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-3 items-center">
                  <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-widest">Talle</span>
                  <button 
                    onClick={() => setShowSizeGuide(true)}
                    className="text-[10px] underline text-zinc-500 hover:text-white flex items-center gap-1"
                  >
                    <Ruler size={12} /> Guía de Talles
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => { setSelectedSize(size); setError(''); }}
                      className={`py-3 text-sm font-bold uppercase border transition-all ${
                        selectedSize === size 
                        ? 'border-white bg-white text-black' 
                        : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                 <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-widest mb-3 block">Cantidad</span>
                 <div className="flex items-center gap-4">
                   <div className="flex items-center border border-zinc-800">
                     <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
                     >
                       <Minus size={16} />
                     </button>
                     <span className="w-10 text-center font-bold text-white">{quantity}</span>
                     <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
                     >
                       <Plus size={16} />
                     </button>
                   </div>
                   <div className="text-zinc-500 text-xs font-medium">
                     Total: <span className="text-white font-bold">${(product.price * quantity).toLocaleString()}</span>
                   </div>
                 </div>
              </div>

            </div>

            {error && <p className="text-red-500 text-xs font-bold mb-4 uppercase">{error}</p>}

            <button 
              onClick={handleAdd}
              className="w-full bg-yellow-400 text-black py-4 font-black text-sm uppercase tracking-widest hover:bg-yellow-300 transition-colors mt-auto flex items-center justify-center gap-2 group"
            >
              Agregar al Carrito <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      <SizeGuideModal 
        isOpen={showSizeGuide} 
        onClose={() => setShowSizeGuide(false)} 
        initialTab={itemType === 'accesorios' ? 'superior' : itemType}
      />
    </>
  );
};

// --- TOAST NOTIFICATION COMPONENT ---
const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-zinc-900 text-white px-6 py-3 rounded-full border border-zinc-800 shadow-2xl flex items-center gap-3 animate-fade-in-up">
      <Check className="text-yellow-400" size={18} />
      <span className="text-xs font-bold uppercase tracking-wide">{message}</span>
    </div>
  );
};

const CartDrawer = ({ isOpen, onClose, cart, onRemove, total }) => {
  const [step, setStep] = useState(0); 
  const [orderData, setOrderData] = useState({
    deliveryType: 'pickup', 
    name: '',
    phone: '',
    street: '',
    number: '',
    locality: '',
    notes: ''
  });

  useEffect(() => { if(!isOpen) setStep(0); }, [isOpen]);

  if (!isOpen) return null;

  const handleCheckout = () => {
    const lineItems = cart.map(item => `• ${item.name} (${item.size}/${item.color}) x${item.quantity} - $${(item.price * item.quantity).toLocaleString()}`).join('%0A');
    
    let deliveryInfo = "";
    if (orderData.deliveryType === 'delivery') {
      deliveryInfo = `🚚 *ENVÍO A DOMICILIO*%0A📍 Dirección: ${orderData.street} ${orderData.number}, ${orderData.locality}`;
    } else {
      deliveryInfo = `🏪 *RETIRO EN LOCAL*`;
    }

    const msg = `👋 *HOLA STREET CULT!* Quiero confirmar mi pedido web:%0A%0A${lineItems}%0A%0A💰 *TOTAL FINAL: $${total.toLocaleString()}*%0A%0A👤 Cliente: ${orderData.name}%0A📞 Tel: ${orderData.phone}%0A${deliveryInfo}%0A📝 Notas: ${orderData.notes}`;
    
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  };

  const isDelivery = orderData.deliveryType === 'delivery';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative w-full max-w-md bg-zinc-950 h-full shadow-2xl flex flex-col border-l border-zinc-800 animate-slide-in-right">
        
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950 sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold text-white uppercase tracking-widest">
              {step === 0 ? 'Tu Carrito' : 'Checkout'} <span className="text-yellow-400">({cart.reduce((acc, item) => acc + item.quantity, 0)})</span>
            </h2>
            {step === 1 && <p className="text-zinc-500 text-xs uppercase tracking-wide mt-1">Paso 2 de 2</p>}
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-600 opacity-50">
              <ShoppingBag size={64} strokeWidth={1} />
              <p className="mt-4 font-bold uppercase tracking-widest text-sm">Carrito Vacío</p>
            </div>
          ) : (
            <>
              {step === 0 && (
                <div className="space-y-4">
                  {cart.map((item, idx) => (
                    <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 bg-zinc-900/50 p-3 border border-zinc-800/50">
                      <img src={item.image} className="w-20 h-24 object-cover bg-zinc-800" alt={item.name} />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-white font-bold text-xs uppercase tracking-wider">{item.name}</h4>
                          <div className="flex gap-3 mt-1">
                            <span className="text-[10px] text-zinc-400 uppercase border border-zinc-700 px-1.5 py-0.5">{item.size}</span>
                            <span className="text-[10px] text-zinc-400 uppercase border border-zinc-700 px-1.5 py-0.5">{item.color}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-end">
                          <div className="flex items-center gap-2">
                             <span className="text-xs text-zinc-500 font-bold">Cant: {item.quantity}</span>
                          </div>
                          <div className="text-right">
                             <span className="text-yellow-400 font-mono font-bold block">${(item.price * item.quantity).toLocaleString()}</span>
                             <button onClick={() => onRemove(idx)} className="text-zinc-500 hover:text-red-500 transition-colors text-[10px] uppercase font-bold">Quitar</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h3 className="font-bold text-xs text-zinc-400 mb-4 uppercase tracking-widest">Método de Entrega</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setOrderData({ ...orderData, deliveryType: 'pickup' })}
                        className={`p-4 border text-xs font-bold uppercase tracking-wider flex flex-col items-center gap-3 transition-all ${!isDelivery ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400' : 'border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-white'}`}
                      >
                        <Store size={20} /> Retiro en Local
                      </button>
                      <button 
                        onClick={() => setOrderData({ ...orderData, deliveryType: 'delivery' })}
                        className={`p-4 border text-xs font-bold uppercase tracking-wider flex flex-col items-center gap-3 transition-all ${isDelivery ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400' : 'border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-white'}`}
                      >
                        <Truck size={20} /> Envío a Domicilio
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-bold text-xs text-zinc-400 uppercase tracking-widest">Tus Datos</h3>
                    <div className="space-y-3">
                      <div className="relative">
                        <User className="absolute left-4 top-3.5 text-zinc-600" size={16} />
                        <input 
                          type="text" 
                          placeholder="NOMBRE COMPLETO" 
                          className="w-full pl-12 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white text-sm focus:border-yellow-400 outline-none transition-colors placeholder:text-zinc-600 uppercase"
                          value={orderData.name} 
                          onChange={e => setOrderData({...orderData, name: e.target.value})} 
                        />
                      </div>
                      <div className="relative">
                        <Phone className="absolute left-4 top-3.5 text-zinc-600" size={16} />
                        <input 
                          type="tel" 
                          placeholder="TELÉFONO" 
                          className="w-full pl-12 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white text-sm focus:border-yellow-400 outline-none transition-colors placeholder:text-zinc-600 uppercase"
                          value={orderData.phone} 
                          onChange={e => setOrderData({...orderData, phone: e.target.value})} 
                        />
                      </div>
                    </div>
                  </div>

                  {isDelivery && (
                    <div className="space-y-4 animate-fade-in">
                      <h3 className="font-bold text-xs text-zinc-400 uppercase tracking-widest">Dirección de Envío</h3>
                      <div className="space-y-3">
                         <div className="grid grid-cols-3 gap-3">
                           <div className="col-span-2">
                             <input type="text" placeholder="CALLE" className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 text-white text-sm focus:border-yellow-400 outline-none uppercase placeholder:text-zinc-600" value={orderData.street} onChange={e => setOrderData({...orderData, street: e.target.value})} />
                           </div>
                           <div className="col-span-1">
                             <input type="text" placeholder="NRO" className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 text-white text-sm focus:border-yellow-400 outline-none uppercase placeholder:text-zinc-600" value={orderData.number} onChange={e => setOrderData({...orderData, number: e.target.value})} />
                           </div>
                        </div>
                        <input type="text" placeholder="LOCALIDAD / BARRIO" className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 text-white text-sm focus:border-yellow-400 outline-none uppercase placeholder:text-zinc-600" value={orderData.locality} onChange={e => setOrderData({...orderData, locality: e.target.value})} />
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-bold text-xs text-zinc-400 mb-3 uppercase tracking-widest">Notas (Opcional)</h3>
                    <div className="relative">
                      <FileText className="absolute left-4 top-3.5 text-zinc-600" size={16} />
                      <textarea 
                        placeholder="ACLARACIONES SOBRE EL PEDIDO..." 
                        className="w-full pl-12 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white text-sm focus:border-yellow-400 outline-none transition-colors placeholder:text-zinc-600 uppercase"
                        rows="2" 
                        value={orderData.notes} 
                        onChange={e => setOrderData({...orderData, notes: e.target.value})}
                      ></textarea>
                    </div>
                  </div>

                </div>
              )}
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-zinc-800 bg-zinc-950">
            <div className="flex justify-between items-end mb-6">
              <span className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Total</span>
              <span className="text-2xl font-bold text-white font-mono">${total.toLocaleString()}</span>
            </div>
            
            <div className="flex gap-4">
              {step === 1 && (
                <button 
                  onClick={() => setStep(0)} 
                  className="px-4 py-4 border border-zinc-800 hover:border-white text-zinc-400 hover:text-white font-bold uppercase text-xs tracking-wider transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              )}
              <button 
                onClick={() => step === 0 ? setStep(1) : handleCheckout()} 
                className="flex-1 bg-white text-black py-4 font-black text-sm uppercase tracking-widest hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2"
              >
                {step === 0 ? 'Iniciar Compra' : 'Enviar Pedido'} <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function UrbanStore() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState(null); // Para notificaciones

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "Todos") return PRODUCTS;
    return PRODUCTS.filter(p => p.category === activeCategory);
  }, [activeCategory]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
  };

  const addToCart = (product, size, color, quantity) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(
        item => item.id === product.id && item.size === size && item.color === color
      );

      if (existingItemIndex >= 0) {
        const newCart = [...prevCart];
        newCart[existingItemIndex] = {
          ...newCart[existingItemIndex],
          quantity: newCart[existingItemIndex].quantity + quantity
        };
        return newCart;
      } else {
        return [...prevCart, { ...product, size, color, quantity }];
      }
    });
    // NOTA: Ya no abrimos el carrito automáticamente
    // setIsCartOpen(true); 
    setToast("Agregado al carrito");
  };

  const cartTotal = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.quantity), 0), [cart]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-yellow-400 selection:text-black">
      <UrbanGridBackground />
      
      {/* NAVBAR */}
      <nav className={`fixed top-0 w-full z-40 transition-all duration-300 border-b ${scrolled ? 'bg-black/90 backdrop-blur-md border-zinc-800 py-4' : 'bg-transparent border-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center">
          <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu />
          </button>

          <div className="text-2xl font-black tracking-tighter italic uppercase select-none cursor-pointer hover:text-yellow-400 transition-colors">
            {SHOP_NAME}
          </div>

          <div className="hidden md:flex gap-8">
            {['Shop', 'New Arrivals', 'Sale'].map((item) => (
              <a key={item} href="#shop" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-6">
            {/* LUPA SIEMPRE VISIBLE */}
            <button 
              onClick={() => setIsSearchOpen(true)} 
              className="hover:text-white text-zinc-400 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <div className="relative cursor-pointer group" onClick={() => setIsCartOpen(true)}>
              <ShoppingBag className="w-5 h-5 text-white group-hover:text-yellow-400 transition-colors" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-yellow-400 text-black text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* COMPONENTES DE UI */}
      {/* El resto del contenido (Hero, Marquee, Shop, Banner, Footer) se mantiene igual */}

      {/* MOBILE MENU */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col p-8 animate-fade-in">
          <div className="flex justify-between items-center mb-12">
            <span className="text-2xl font-black italic">{SHOP_NAME}</span>
            <button onClick={() => setIsMobileMenuOpen(false)}><X /></button>
          </div>
          <div className="flex flex-col gap-8 text-xl font-bold uppercase tracking-tight">
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                onClick={() => { setActiveCategory(cat); setIsMobileMenuOpen(false); document.getElementById('shop').scrollIntoView(); }}
                className="text-left hover:text-yellow-400 transition-colors"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* HERO SECTION */}
      <header className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="w-full md:w-1/2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 mb-6">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
                <span className="text-yellow-400 text-[10px] font-bold uppercase tracking-widest">Nueva Colección</span>
              </div>
              <h1 className="text-5xl md:text-8xl font-black uppercase leading-[0.9] tracking-tighter mb-6 text-white">
                Urban<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-500 to-white">Evolution</span><br/>
                Protocol
              </h1>
              <p className="text-zinc-400 max-w-md mx-auto md:mx-0 mb-8 font-medium leading-relaxed">
                Ropa técnica diseñada para el caos urbano. Envíos a todo el país.
              </p>
              <button 
                onClick={() => document.getElementById('shop').scrollIntoView({ behavior: 'smooth' })}
                className="bg-white text-black px-8 py-4 font-black uppercase tracking-widest hover:bg-yellow-400 transition-all inline-flex items-center gap-3"
              >
                Comprar Ahora <ArrowRight size={18} />
              </button>
            </div>
            
            <div className="w-full md:w-1/2 relative group">
              <div className="absolute inset-0 bg-yellow-400 blur-[100px] opacity-10 group-hover:opacity-20 transition-opacity"></div>
              <div className="relative aspect-[4/5] bg-zinc-900 border border-zinc-800 overflow-hidden">
                 <img 
                  src="https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?q=80&w=1000&auto=format&fit=crop" 
                  className="w-full h-full object-cover contrast-110 hover:scale-105 transition-all duration-700 ease-out" 
                  alt="Hero" 
                />
                <div className="absolute bottom-0 left-0 bg-black/80 backdrop-blur p-4 border-t border-r border-zinc-800">
                  <p className="text-xs font-bold uppercase text-yellow-400">Season 2025</p>
                  <p className="text-white text-[10px] uppercase tracking-widest">Streetwear Division</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Marquee text="Envíos Gratis > $100.000 • 3 Cuotas Sin Interés • Cambios Gratis" />

      {/* SHOP GRID */}
      <section id="shop" className="py-24 relative z-10 bg-zinc-950 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6 border-b border-zinc-900 pb-8">
            <div>
              <h2 className="text-4xl font-black uppercase tracking-tighter text-white mb-2">Productos</h2>
              <p className="text-zinc-500 text-sm">Mostrando {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredProducts.length)} de {filteredProducts.length} items</p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-all ${
                    activeCategory === cat 
                    ? 'bg-white text-black border-white' 
                    : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-yellow-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 min-h-[50vh]">
            {currentItems.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onClick={setSelectedProduct} 
              />
            ))}
          </div>

          <Pagination 
            itemsPerPage={itemsPerPage} 
            totalItems={filteredProducts.length} 
            paginate={paginate} 
            currentPage={currentPage} 
          />

        </div>
      </section>

      {/* BANNER INFORMATIVO */}
      <section className="py-20 border-y border-zinc-800 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="flex flex-col items-center gap-4 group">
            <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-yellow-400 group-hover:border-yellow-400 transition-all">
              <Truck size={32} />
            </div>
            <h3 className="font-bold uppercase tracking-wider text-white">Envíos Flash</h3>
            <p className="text-sm text-zinc-500 max-w-xs">Despachamos en el día para CABA y GBA.</p>
          </div>
          <div className="flex flex-col items-center gap-4 group">
            <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-yellow-400 group-hover:border-yellow-400 transition-all">
              <ShieldCheck size={32} />
            </div>
            <h3 className="font-bold uppercase tracking-wider text-white">Garantía Total</h3>
            <p className="text-sm text-zinc-500 max-w-xs">Compra protegida. Devolución sin cargo.</p>
          </div>
          <div className="flex flex-col items-center gap-4 group">
            <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-yellow-400 group-hover:border-yellow-400 transition-all">
              <Box size={32} />
            </div>
            <h3 className="font-bold uppercase tracking-wider text-white">Pick Up Point</h3>
            <p className="text-sm text-zinc-500 max-w-xs">Retirá gratis por nuestro local en Palermo.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-black text-white pt-20 pb-8 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div>
            <h4 className="text-2xl font-black italic mb-6">{SHOP_NAME}</h4>
            <p className="text-zinc-500 text-sm mb-6">
              Estética industrial y calidad premium. Diseñado para durar.
            </p>
            <div className="flex gap-4">
              <Instagram className="w-5 h-5 text-zinc-400 hover:text-yellow-400 cursor-pointer" />
              <Twitter className="w-5 h-5 text-zinc-400 hover:text-yellow-400 cursor-pointer" />
              <Facebook className="w-5 h-5 text-zinc-400 hover:text-yellow-400 cursor-pointer" />
            </div>
          </div>
          
          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest mb-6 text-zinc-400">Categorías</h5>
            <ul className="space-y-3 text-sm font-medium text-zinc-300">
              {CATEGORIES.slice(1).map(cat => (
                <li key={cat}><a href="#" onClick={(e) => { e.preventDefault(); setActiveCategory(cat); document.getElementById('shop').scrollIntoView(); }} className="hover:text-yellow-400 transition-colors">{cat}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest mb-6 text-zinc-400">Ayuda</h5>
            <ul className="space-y-3 text-sm font-medium text-zinc-300">
              <li><a href="#" className="hover:text-yellow-400 transition-colors">Seguimiento</a></li>
              <li><a href="#" className="hover:text-yellow-400 transition-colors">Talles</a></li>
              <li><a href="#" className="hover:text-yellow-400 transition-colors">Locales</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest mb-6 text-zinc-400">Newsletter</h5>
            <div className="flex">
              <input type="email" placeholder="EMAIL" className="bg-zinc-900 border border-zinc-800 text-white px-4 py-3 text-xs w-full focus:border-yellow-400 outline-none uppercase placeholder:text-zinc-600" />
              <button className="bg-yellow-400 text-black px-4 font-bold hover:bg-white transition-colors"><ArrowUpRight /></button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 border-t border-zinc-900 pt-8 flex justify-between items-center">
          <p className="text-zinc-600 text-[10px] uppercase tracking-widest">© 2025 {SHOP_NAME}.</p>
        </div>
      </footer>

      {/* OVERLAYS Y MODALES */}

      <SearchOverlay 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        products={PRODUCTS}
        onProductSelect={(product) => {
          setSelectedProduct(product);
          setIsSearchOpen(false);
        }}
      />

      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onAddToCart={addToCart}
        />
      )}
      
      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cart={cart} 
        onRemove={(i) => setCart(cart.filter((_, idx) => idx !== i))}
        total={cartTotal}
      />

      {/* TOAST */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-slide-in-right { animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.3s ease-out; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-up { animation: fadeInUp 0.4s ease-out; }
      `}</style>
    </div>
  );
}