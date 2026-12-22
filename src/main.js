import { createRobot } from "./robot3d.js";

const $ = (id) => document.getElementById(id);
const panel=$("chatPanel"),messages=$("chatMessages"),input=$("chatInput"),caption=$("robotCaption");
let robot=null,heroRobot=null,bag=[],orderRunning=false,selectedProduct=null;
const products=[{name:"Franela básica",price:5},{name:"Franela premium",price:10},{name:"Pantalón",price:10},{name:"Zapatos",price:10},{name:"Vestido",price:15},{name:"Short",price:5}];
function openChat(){panel.classList.add("open");panel.setAttribute("aria-hidden","false");if(!robot)robot=createRobot($("robotCanvas"),true);setTimeout(()=>input.focus(),180);}
function closeChat(){panel.classList.remove("open");panel.setAttribute("aria-hidden","true");}
$("chatLauncher").addEventListener("click",openChat);$("closeChat").addEventListener("click",closeChat);
function addMessage(text,who="bot"){const el=document.createElement("div");el.className="message "+(who==="user"?"user-message":"bot-message");el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;}
function react(name,line){if(name!=="confirm"&&robot)robot.react(name);caption.textContent=line;}
function detectProduct(raw){
 const s=raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 if(/\b(pantalon|pantalones)\b/.test(s))return products.find(p=>p.name==="Pantalón");
 if(/\b(zapato|zapatos)\b/.test(s))return products.find(p=>p.name==="Zapatos");
 if(/\b(vestido|vestidos)\b/.test(s))return products.find(p=>p.name==="Vestido");
 if(/\b(short|shorts)\b/.test(s))return products.find(p=>p.name==="Short");
 if(/\b(franela|franelas|camiseta|camisetas)\b/.test(s))return products.find(p=>p.name==="Franela básica");
 return null;
}
function classify(raw){const s=raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 if(/\b(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|saludos)\b/.test(s))return"hello";
 if(/precio|precios|costo|cuanto|vale|valor|cuestan|cuesta/.test(s))return"cost";
 if(/delivery|envio|entrega|domicilio|caracas/.test(s))return"delivery";
 if(/talla|tallas|xl|\b(s|m|l)\b/.test(s))return"sizes";
 if(/pago|paypal|binance|pago movil|transferencia|efectivo/.test(s))return"payments";
 if(/confirmo pedido|confirmar pedido|confirmar compra|finalizar pedido|hacer pedido/.test(s))return"confirm";
 if(detectProduct(raw)||/compr|pedido|quiero|agregar|carrito/.test(s))return"buy";
 if(/gracias|listo|perfecto/.test(s))return"thanks";
 return"thinking";
}
const answers={
 hello:"¡Hola! 👋 Bienvenido a ANIMEDEROPA. ¿En qué te podemos ayudar?",
 cost:"¡Claro! Tenemos prendas desde $5, $10, $15 y $20. Dime qué producto te interesa y te ayudo a elegir.",
 delivery:"¡Sí! 🚚 Hacemos delivery en todo Caracas por una tarifa fija de $5.",
 sizes:"Tenemos tallas S, M, L y XL. Si me dices qué prenda buscas, te ayudo a escoger.",
 payments:"Puedes pagar mediante PayPal, Binance, Pago Móvil, efectivo o transferencia.",
 buy:"¡Qué emoción! 🛍️ Puedes agregar productos al carrito desde el catálogo. Cuando estés listo, escribe “confirmo pedido” y prepararemos el resumen.",
 confirm:"¡Pedido preparado! 🎉 Tu pedido de demostración está listo. En esta versión de prueba todavía falta configurar el número de WhatsApp de ANIMEDEROPA para enviarlo a la tienda.",
 thanks:"¡Con muchísimo gusto! 💗 Aquí estoy para ayudarte cuando quieras.",
 thinking:"¡Te escucho! 😊 Puedo ayudarte con precios, productos, tallas, métodos de pago y delivery en Caracas."
};
const captions={hello:"¡Hola! 👋",cost:"Te cuento los precios 💵",delivery:"¡Tu envío va en camino! 🚚",sizes:"Busquemos tu talla 👕",payments:"Estas son las formas de pago 💳",buy:"¡Vamos de compras! 🛍️",confirm:"¡Pedido confirmado! 🎉",thanks:"¡Gracias a ti! 💗",thinking:"Estoy pensando... 🤔"};
function respond(text){
 const intent=classify(text),matched=detectProduct(text);
 if(matched){
   selectedProduct={...matched};
   bag.splice(0,bag.length,{...selectedProduct});
   $("bagCount").textContent=bag.length;
   react("buy","¡Encontré "+matched.name+"! 🛍️");
   addMessage("¡Perfecto! Has elegido "+matched.name+". Lo agregué como único producto del carrito.\\nPrecio: $"+matched.price+".\\nCuando quieras, escribe “confirmo pedido”.");
   return "buy";
 }
 if(intent==="confirm"&&selectedProduct){
   bag.splice(0,bag.length,{...selectedProduct});
   $("bagCount").textContent=bag.length;
 }
 react(intent,captions[intent]);let answer=answers[intent];
 if((intent==="buy"||intent==="confirm")&&bag.length)answer+="\\n\\nProducto del pedido: "+bag.map(p=>p.name).join(", ")+".\\nSubtotal: $"+bag.reduce((n,p)=>n+p.price,0)+".\\nDelivery: $5.\\nTotal: $"+(bag.reduce((n,p)=>n+p.price,0)+5)+".";
 if(intent==="confirm"&&!bag.length)answer+="\\n\\nTodavía no has agregado productos al carrito.";
 addMessage(answer);if(intent==="confirm"&&bag.length&&robot)robot.react("celebrate");return intent;
}
function productKind(name){const s=name.toLowerCase();if(s.includes("pantal"))return"pants";if(s.includes("zapato"))return"shoes";if(s.includes("vestido"))return"dress";if(s.includes("short"))return"shorts";return"shirt";}
async function runOrderSequence(){
 if(orderRunning||!robot?.playOrder)return;
 orderRunning=true;
 try{
   const confirmed=selectedProduct?[{...selectedProduct}]:bag.map(p=>({...p}));
   for(const item of confirmed){
     const button=[...document.querySelectorAll(".add-button")].find(b=>b.dataset.product===item.name);
     if(!button){addMessage("No encontré "+item.name+" en el catálogo; no voy a recoger otra prenda.");continue;}
     const card=button.closest(".product-card");
     if(card)await robot.playOrder(card,$("bagButton"),productKind(item.name));
   }
 }catch(e){console.warn("Animación de entrega:",e);}
 finally{orderRunning=false;}
}
function send(text){const value=(text??input.value).trim();if(!value)return;addMessage(value,"user");input.value="";respond(value);input.blur();}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();send();});
document.querySelectorAll(".quick-replies button").forEach(b=>b.addEventListener("click",()=>send(b.dataset.message)));
document.querySelectorAll(".add-button").forEach(b=>b.addEventListener("click",()=>{bag.push({name:b.dataset.product,price:Number(b.dataset.price)});$("bagCount").textContent=bag.length;toast(b.dataset.product+" agregado al carrito");react("celebrate","¡Buena elección! 🎉");}));
function toast(text){const el=$("toast");el.textContent=text;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2100);}
$("bagButton").addEventListener("click",()=>{openChat();addMessage(bag.length?("Tu carrito:\n"+bag.map(p=>"• "+p.name+" — $"+p.price).join("\n")+"\nSubtotal: $"+bag.reduce((n,p)=>n+p.price,0)+"\nDelivery: $5"):"Tu carrito está vacío. ¡Puedes agregar productos desde el catálogo!");react("thinking","Revisemos tu bolsa 🛍️");});
window.addEventListener("keydown",e=>{if(e.key==="Escape")closeChat();});
try{heroRobot=createRobot($("heroRobot"),false);}catch(e){console.warn("No se pudo iniciar el robot decorativo:",e);}
