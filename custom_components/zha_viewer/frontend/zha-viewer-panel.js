var z=globalThis,F=z.ShadowRoot&&(z.ShadyCSS===void 0||z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,q=Symbol(),he=new WeakMap,M=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==q)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(F&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=he.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&he.set(t,e))}return e}toString(){return this.cssText}},pe=r=>new M(typeof r=="string"?r:r+"",void 0,q),Z=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((s,i,a)=>s+(l=>{if(l._$cssResult$===!0)return l.cssText;if(typeof l=="number")return l;throw Error("Value passed to 'css' function must be a 'css' function result: "+l+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[a+1],r[0]);return new M(t,r,q)},ue=(r,e)=>{if(F)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),i=z.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,r.appendChild(s)}},K=F?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return pe(t)})(r):r;var{is:Oe,defineProperty:Pe,getOwnPropertyDescriptor:Re,getOwnPropertyNames:Le,getOwnPropertySymbols:He,getPrototypeOf:Ue}=Object,I=globalThis,_e=I.trustedTypes,ze=_e?_e.emptyScript:"",Fe=I.reactiveElementPolyfillSupport,N=(r,e)=>r,V={toAttribute(r,e){switch(e){case Boolean:r=r?ze:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},$e=(r,e)=>!Oe(r,e),me={attribute:!0,type:String,converter:V,reflect:!1,useDefault:!1,hasChanged:$e};Symbol.metadata??=Symbol("metadata"),I.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=me){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(e,s,t);i!==void 0&&Pe(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){let{get:i,set:a}=Re(this.prototype,e)??{get(){return this[t]},set(l){this[t]=l}};return{get:i,set(l){let d=i?.call(this);a?.call(this,l),this.requestUpdate(e,d,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??me}static _$Ei(){if(this.hasOwnProperty(N("elementProperties")))return;let e=Ue(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(N("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(N("properties"))){let t=this.properties,s=[...Le(t),...He(t)];for(let i of s)this.createProperty(i,t[i])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,i]of t)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let i=this._$Eu(t,s);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let i of s)t.unshift(K(i))}else e!==void 0&&t.push(K(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ue(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(i!==void 0&&s.reflect===!0){let a=(s.converter?.toAttribute!==void 0?s.converter:V).toAttribute(t,s.type);this._$Em=e,a==null?this.removeAttribute(i):this.setAttribute(i,a),this._$Em=null}}_$AK(e,t){let s=this.constructor,i=s._$Eh.get(e);if(i!==void 0&&this._$Em!==i){let a=s.getPropertyOptions(i),l=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:V;this._$Em=i;let d=l.fromAttribute(t,a.type);this[i]=d??this._$Ej?.get(i)??d,this._$Em=null}}requestUpdate(e,t,s,i=!1,a){if(e!==void 0){let l=this.constructor;if(i===!1&&(a=this[e]),s??=l.getPropertyOptions(e),!((s.hasChanged??$e)(a,t)||s.useDefault&&s.reflect&&a===this._$Ej?.get(e)&&!this.hasAttribute(l._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:a},l){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,l??t??this[e]),a!==!0||l!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,a]of this._$Ep)this[i]=a;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,a]of s){let{wrapped:l}=a,d=this[i];l!==!0||this._$AL.has(i)||d===void 0||this.C(i,void 0,a,d)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[N("elementProperties")]=new Map,$[N("finalized")]=new Map,Fe?.({ReactiveElement:$}),(I.reactiveElementVersions??=[]).push("2.1.2");var te=globalThis,ge=r=>r,W=te.trustedTypes,fe=W?W.createPolicy("lit-html",{createHTML:r=>r}):void 0,ke="$lit$",b=`lit$${Math.random().toFixed(9).slice(2)}$`,Se="?"+b,Ie=`<${Se}>`,w=document,O=()=>w.createComment(""),P=r=>r===null||typeof r!="object"&&typeof r!="function",se=Array.isArray,We=r=>se(r)||typeof r?.[Symbol.iterator]=="function",J=`[ 	
\f\r]`,j=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,be=/-->/g,ve=/>/g,y=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ye=/'/g,xe=/"/g,Ae=/^(?:script|style|textarea|title)$/i,ie=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),o=ie(1),nt=ie(2),ot=ie(3),k=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),we=new WeakMap,x=w.createTreeWalker(w,129);function Ce(r,e){if(!se(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return fe!==void 0?fe.createHTML(e):e}var Be=(r,e)=>{let t=r.length-1,s=[],i,a=e===2?"<svg>":e===3?"<math>":"",l=j;for(let d=0;d<t;d++){let n=r[d],h,u,p=-1,_=0;for(;_<n.length&&(l.lastIndex=_,u=l.exec(n),u!==null);)_=l.lastIndex,l===j?u[1]==="!--"?l=be:u[1]!==void 0?l=ve:u[2]!==void 0?(Ae.test(u[2])&&(i=RegExp("</"+u[2],"g")),l=y):u[3]!==void 0&&(l=y):l===y?u[0]===">"?(l=i??j,p=-1):u[1]===void 0?p=-2:(p=l.lastIndex-u[2].length,h=u[1],l=u[3]===void 0?y:u[3]==='"'?xe:ye):l===xe||l===ye?l=y:l===be||l===ve?l=j:(l=y,i=void 0);let f=l===y&&r[d+1].startsWith("/>")?" ":"";a+=l===j?n+Ie:p>=0?(s.push(h),n.slice(0,p)+ke+n.slice(p)+b+f):n+b+(p===-2?d:f)}return[Ce(r,a+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},R=class r{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let a=0,l=0,d=e.length-1,n=this.parts,[h,u]=Be(e,t);if(this.el=r.createElement(h,s),x.currentNode=this.el.content,t===2||t===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(i=x.nextNode())!==null&&n.length<d;){if(i.nodeType===1){if(i.hasAttributes())for(let p of i.getAttributeNames())if(p.endsWith(ke)){let _=u[l++],f=i.getAttribute(p).split(b),U=/([.?@])?(.*)/.exec(_);n.push({type:1,index:a,name:U[2],strings:f,ctor:U[1]==="."?X:U[1]==="?"?G:U[1]==="@"?Y:C}),i.removeAttribute(p)}else p.startsWith(b)&&(n.push({type:6,index:a}),i.removeAttribute(p));if(Ae.test(i.tagName)){let p=i.textContent.split(b),_=p.length-1;if(_>0){i.textContent=W?W.emptyScript:"";for(let f=0;f<_;f++)i.append(p[f],O()),x.nextNode(),n.push({type:2,index:++a});i.append(p[_],O())}}}else if(i.nodeType===8)if(i.data===Se)n.push({type:2,index:a});else{let p=-1;for(;(p=i.data.indexOf(b,p+1))!==-1;)n.push({type:7,index:a}),p+=b.length-1}a++}}static createElement(e,t){let s=w.createElement("template");return s.innerHTML=e,s}};function A(r,e,t=r,s){if(e===k)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl,a=P(e)?void 0:e._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(r),i._$AT(r,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=A(r,i._$AS(r,e.values),i,s)),e}var Q=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??w).importNode(t,!0);x.currentNode=i;let a=x.nextNode(),l=0,d=0,n=s[0];for(;n!==void 0;){if(l===n.index){let h;n.type===2?h=new L(a,a.nextSibling,this,e):n.type===1?h=new n.ctor(a,n.name,n.strings,this,e):n.type===6&&(h=new ee(a,this,e)),this._$AV.push(h),n=s[++d]}l!==n?.index&&(a=x.nextNode(),l++)}return x.currentNode=w,i}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},L=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=A(this,e,t),P(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==k&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):We(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&P(this._$AH)?this._$AA.nextSibling.data=e:this.T(w.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=R.createElement(Ce(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{let a=new Q(i,this),l=a.u(this.options);a.p(t),this.T(l),this._$AH=a}}_$AC(e){let t=we.get(e.strings);return t===void 0&&we.set(e.strings,t=new R(e)),t}k(e){se(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,i=0;for(let a of e)i===t.length?t.push(s=new r(this.O(O()),this.O(O()),this,this.options)):s=t[i],s._$AI(a),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=ge(e).nextSibling;ge(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,a){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(e,t=this,s,i){let a=this.strings,l=!1;if(a===void 0)e=A(this,e,t,0),l=!P(e)||e!==this._$AH&&e!==k,l&&(this._$AH=e);else{let d=e,n,h;for(e=a[0],n=0;n<a.length-1;n++)h=A(this,d[s+n],t,n),h===k&&(h=this._$AH[n]),l||=!P(h)||h!==this._$AH[n],h===c?e=c:e!==c&&(e+=(h??"")+a[n+1]),this._$AH[n]=h}l&&!i&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},X=class extends C{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}},G=class extends C{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}},Y=class extends C{constructor(e,t,s,i,a){super(e,t,s,i,a),this.type=5}_$AI(e,t=this){if((e=A(this,e,t,0)??c)===k)return;let s=this._$AH,i=e===c&&s!==c||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,a=e!==c&&(s===c||i);i&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ee=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){A(this,e)}};var qe=te.litHtmlPolyfillSupport;qe?.(R,L),(te.litHtmlVersions??=[]).push("3.3.3");var Ee=(r,e,t)=>{let s=t?.renderBefore??e,i=s._$litPart$;if(i===void 0){let a=t?.renderBefore??null;s._$litPart$=i=new L(e.insertBefore(O(),a),a,void 0,t??{})}return i._$AI(r),i};var ae=globalThis,v=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ee(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return k}};v._$litElement$=!0,v.finalized=!0,ae.litElementHydrateSupport?.({LitElement:v});var Ze=ae.litElementPolyfillSupport;Ze?.({LitElement:v});(ae.litElementVersions??=[]).push("4.2.2");var re=1e3,B=300,Ke=5e3,ne={rx:"Received",tx:"Sent",route_record:"Route record",route_error:"Route error",join:"Join / rejoin",decode_error:"Decode error",unknown:"Unknown"},Ve={"":"All types",messages:"Messages (sent + received)",route:"Routing (records + errors)",join:"Joins / rejoins"},Je={messages:["rx","tx"],route:["route_record","route_error"],join:["join"]},g={ack_lost:{label:"ack lost",text:"Sending failed, but the device answered: it received the message and only its acknowledgement was lost."},ack_lost_likely:{label:"ack lost?",text:'Sending failed, but the device sent something on the same cluster meanwhile, so it probably received it. Turn on "Record outgoing message contents" for exact matching.'},delivery_failed:{label:"failed",text:"Sending failed and nothing came back from the device."},no_reply:{label:"no reply",text:"Delivered, but the expected reply didn't arrive within 20 seconds. Requests many devices don't support (routing and binding tables) are only flagged if the device has answered one before."},retry:{label:"retry",text:"The same message was sent again (same destination, transaction number and contents)."},duplicate:{label:"duplicate",text:"The same message was received again (same source, transaction number and contents)."},burst:{label:"burst",text:"The device sent 60 or more messages of its own within a minute (normal devices send at most about 25). Usually a firmware fault or a device that keeps restarting."}},le=r=>(r.issues||"").split(",").filter(Boolean),m=r=>r==null?"":"0x"+r.toString(16).padStart(4,"0");function Te(r){let e=new Date(r*1e3),t=(s,i=2)=>String(s).padStart(i,"0");return`${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}.${t(e.getMilliseconds(),3)}`}function E(r){return new Date(r*1e3).toLocaleString()}function De(r){let e=Math.floor(r/60);if(e<1)return"under a minute";if(e<60)return`${e} min`;let t=Math.floor(e/60);return t<24?`${t} h ${String(e%60).padStart(2,"0")} min`:`${Math.floor(t/24)} d ${t%24} h`}function S(r){let e=new Date(r*1e3),t=e.toDateString()===new Date().toDateString(),s=e.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});return t?s:`${e.toLocaleDateString([],{day:"numeric",month:"short"})} ${s}`}function de(r){return r==null?"":r<90?`${Math.round(r)} s`:r<5400?`${Math.round(r/60)} min`:`${(r/3600).toFixed(1)} h`}function Me(r){return r?`${de(Math.max(0,Date.now()/1e3-r))} ago`:"\u2014"}var Ne=r=>r==null?"":r>=1e4?`${(r/1e3).toFixed(1)} s`:`${Math.round(r)} ms`;function Qe(r){return r===60?"minute":r===3600?"hour":r<3600?`${r/60} minutes`:`${r/3600} hours`}var T=(r,e=0)=>r==null?"":`${(r*100).toFixed(e)}%`,D=r=>r==null?"":r>=100?Math.round(r).toString():String(r),Xe={900:"Last 15 min",3600:"Last hour",21600:"Last 6 hours",86400:"Last 24 hours","":"All stored"},Ge=3,Ye={light:{received:"#257de0",sent:"#f47230",failed:"#dc3c3d"},dark:{received:"#338ced",sent:"#e76624",failed:"#dc3c3d"}},oe={silent:{label:"silent",order:0,text:"Quiet for much longer than usual"},not_heard:{label:"not heard",order:1,text:"Nothing received from it since capturing started"},learning:{label:"learning",order:2,text:"Not heard often enough yet to know its usual interval"},ok:{label:"ok",order:3,text:"Heard within its usual interval"},not_capturing:{label:"\u2014",order:4,text:"Capture is off"}},H=Object.freeze({ieee:"",direction:"",kind:"",failed_only:!1,undecoded:!1,issue:"",hide_loopback:!0,text:""});function je(r){return(r/1024/1024).toFixed(1)}function et(r,e){if(e.ieee&&r.src_ieee!==e.ieee&&r.dst_ieee!==e.ieee||e.direction&&r.direction!==e.direction||e.kinds&&e.kinds.length&&!e.kinds.includes(r.kind)||e.failed_only&&r.status!=="failed")return!1;if(e.issue){let s=le(r);if(e.issue==="any"?!s.length:!s.includes(e.issue))return!1}if(e.undecoded&&r.decode_status!=="partial"&&r.decode_status!=="raw"||e.cluster!=null&&r.cluster!==e.cluster||e.hide_loopback!==!1&&r.ezsp_type&&r.ezsp_type.includes("LOOPBACK"))return!1;let t=(e.text||"").trim().toLowerCase();return!(t&&![r.cluster_name,r.command_name,r.payload_hex,r.src_ieee,r.dst_ieee,r.status_name,r.summary].filter(Boolean).join(" ").toLowerCase().includes(t))}function tt(r){let e=10**Math.floor(Math.log10(r));for(let t of[1,2,4,6,8,10])if(r<=t*e)return Math.max(2,t*e);return r}var ce=class extends v{static properties={hass:{attribute:!1},narrow:{type:Boolean},panel:{attribute:!1},_rows:{state:!0},_devices:{state:!0},_status:{state:!0},_filters:{state:!0},_paused:{state:!0},_pending:{state:!0},_selected:{state:!0},_error:{state:!0},_loading:{state:!0},_hasOlder:{state:!0},_tab:{state:!0},_problems:{state:!0},_stats:{state:!0},_statsWindow:{state:!0},_statsDevice:{state:!0},_statsSort:{state:!0},_hover:{state:!0},_health:{state:!0},_allCounters:{state:!0}};constructor(){super(),this._rows=[],this._devices={},this._status=null,this._filters={...H},this._paused=!1,this._pending=[],this._selected=null,this._error="",this._loading=!1,this._hasOlder=!1,this._tab="messages",this._problems=null,this._stats=null,this._statsWindow="3600",this._statsDevice="",this._statsSort="messages",this._hover=null,this._health=null,this._allCounters=!1,this._ticks=0,this._started=!1,this._unsub=null,this._timer=null,this._textDebounce=null}updated(e){e.has("hass")&&this.hass&&!this._started&&(this._started=!0,this._start())}connectedCallback(){super.connectedCallback(),this._started&&this._start()}disconnectedCallback(){super.disconnectedCallback(),this._stop()}async _start(){this._stop();try{await Promise.all([this._loadDevices(),this._loadStatus(),this._loadHealth()]),await this._reload(),this._unsub=await this.hass.connection.subscribeMessage(e=>this._onRows(e.rows,e.updates),{type:"zha_viewer/subscribe"}),this._timer=setInterval(()=>{this._ticks+=1,this._loadStatus(),this._tab==="problems"&&this._loadProblems(),this._tab==="statistics"&&this._ticks%Ge===0&&this._loadStats(),(this._tab==="health"||this._ticks%12===0)&&this._loadHealth()},Ke),this._error=""}catch(e){this._error=e?.message||String(e)}}_stop(){this._unsub&&(this._unsub(),this._unsub=null),this._timer&&(clearInterval(this._timer),this._timer=null)}_apiFilters(){let e=this._filters;return{ieee:e.ieee||null,direction:e.direction||null,kinds:Je[e.kind]||null,failed_only:e.failed_only,undecoded:e.undecoded,issue:e.issue||null,hide_loopback:e.hide_loopback,text:e.text||null}}async _loadDevices(){this._devices=await this.hass.callWS({type:"zha_viewer/devices"})}async _loadProblems(){try{this._problems=await this.hass.callWS({type:"zha_viewer/problems",filters:{hide_loopback:this._filters.hide_loopback}})}catch(e){this._error=e?.message||String(e)}}async _loadStats(){try{let e=this._statsWindow?Date.now()/1e3-Number(this._statsWindow):null;this._stats=await this.hass.callWS({type:"zha_viewer/statistics",since:e,ieee:this._statsDevice||null})}catch(e){this._error=e?.message||String(e)}}async _loadHealth(){try{this._health=await this.hass.callWS({type:"zha_viewer/health"})}catch(e){this._error=e?.message||String(e)}}async _loadStatus(){try{this._status=await this.hass.callWS({type:"zha_viewer/status"})}catch(e){this._error=e?.message||String(e)}}async _reload(){this._loading=!0;try{let e=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),limit:B});this._rows=e,this._pending=[],this._hasOlder=e.length===B}finally{this._loading=!1}}async _loadOlder(){if(this._rows.length){this._loading=!0;try{let e=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),before_id:this._rows[this._rows.length-1].id,limit:B});this._rows=[...this._rows,...e],this._hasOlder=e.length===B}finally{this._loading=!1}}}_onRows(e,t){if(t?.length&&this._applyUpdates(t),!e?.length)return;let s=this._apiFilters(),i=e.filter(l=>et(l,s)).reverse();if(!i.length)return;if(i.some(l=>l.src_ieee&&!this._devices[l.src_ieee]||l.dst_ieee&&!this._devices[l.dst_ieee])&&this._loadDevices(),this._paused){this._pending=[...i,...this._pending].slice(0,re);return}this._rows=[...i,...this._rows].slice(0,re)}_applyUpdates(e){let t=new Map(e.map(i=>[i.id,i])),s=i=>i.some(a=>t.has(a.id))?i.map(a=>t.get(a.id)||a):i;this._rows=s(this._rows),this._pending=s(this._pending),this._selected&&t.has(this._selected.id)&&(this._selected=t.get(this._selected.id))}async _select(e){let t=this._rows.find(s=>s.id===e)||this._pending.find(s=>s.id===e);t||(t=(await this.hass.callWS({type:"zha_viewer/get",ids:[e]}))[0]),t?this._selected=t:this._error=`Message #${e} is no longer stored.`}_setTab(e){this._tab=e,e==="problems"&&this._loadProblems(),e==="statistics"&&this._loadStats(),e==="health"&&(this._loadHealth(),this._loadDevices())}_setStatsWindow(e){this._statsWindow=e,this._loadStats()}_setStatsDevice(e){this._statsDevice=this._statsDevice===e?"":e,this._hover=null,this._loadStats()}_showDeviceMessages(e){this._filters={...H,ieee:e},this._tab="messages",this._reload()}_showDeviceProblems(e){this._filters={...this._filters,ieee:e,issue:"any"},this._tab="messages",this._reload()}_setFilter(e,t){this._filters={...this._filters,[e]:t},e==="text"?(clearTimeout(this._textDebounce),this._textDebounce=setTimeout(()=>this._reload(),300)):this._reload()}_clearFilters(){clearTimeout(this._textDebounce),this._filters={...H},this._reload()}_filtersChanged(){return Object.keys(H).some(e=>this._filters[e]!==H[e])}_togglePause(){this._paused=!this._paused,!this._paused&&this._pending.length&&(this._rows=[...this._pending,...this._rows].slice(0,re),this._pending=[])}async _toggleCapture(e){await this.hass.callWS({type:"zha_viewer/set_capture",enabled:e.target.checked}),await this._loadStatus()}async _clear(){confirm("Delete all captured messages from memory?")&&(await this.hass.callWS({type:"zha_viewer/clear"}),this._rows=[],this._pending=[],this._selected=null,await this._loadStatus())}async _export(){let e=`/api/zha_viewer/export?filters=${encodeURIComponent(JSON.stringify(this._apiFilters()))}`,t=await this.hass.fetchWithAuth(e);if(!t.ok){this._error=`Export failed: HTTP ${t.status}`;return}let s=await t.blob(),i=/filename="([^"]+)"/.exec(t.headers.get("Content-Disposition")||"")?.[1]||"zha_viewer.jsonl",a=document.createElement("a");a.href=URL.createObjectURL(s),a.download=i,a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}_deviceName(e,t){let s=e&&this._devices[e];return s?s.role==="Coordinator"?"Coordinator":s.name:e||(t==null?"\u2014":t>=65528?`Broadcast ${m(t)}`:`NWK ${m(t)}`)}_target(e){return e.dst_mode==="multicast"?`Group ${m(e.group_id)}`:e.dst_mode==="broadcast"&&!e.dst_ieee?e.dst_nwk!=null?`Broadcast ${m(e.dst_nwk)}`:"Broadcast":this._deviceName(e.dst_ieee,e.dst_nwk)}_cluster(e){return e.kind!=="rx"&&e.kind!=="tx"?"":e.cluster_name?`${e.cluster_name}`:m(e.cluster)}_command(e){switch(e.kind){case"rx":case"tx":return e.command_name?e.command_name.replace(/_/g," "):e.command_id!=null?`cmd 0x${e.command_id.toString(16).padStart(2,"0")}`:e.kind==="tx"?"(contents not recorded)":"";case"route_record":return`via ${(e.relays||[]).map(t=>this._nameForNwk(t)).join(" \u2192 ")||"direct"}`;case"join":return(e.status_name||"").replace(/_/g," ").toLowerCase();default:return ne[e.kind]||e.kind}}_nameForNwk(e){let t=Object.entries(this._devices).find(([,s])=>s.nwk===e);return t?this._deviceName(t[0],e):`NWK ${m(e)}`}_sortedDevices(){return Object.entries(this._devices).filter(([,e])=>e.role!=="Coordinator").sort((e,t)=>e[1].name.localeCompare(t[1].name))}render(){let e=this._status;return o`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Zigbee Traffic</div>
      </div>
      <div class="content">
        ${this._error?o`<div class="error">${this._error}</div>`:c}
        ${this._renderStatus(e)} ${this._renderTabs(e)}
        ${this._tab==="problems"?this._renderProblems():this._tab==="statistics"?this._renderStatistics():this._tab==="health"?this._renderHealth():o`${this._renderFilters()}
              <div class="main ${this._selected?"with-details":""}">
                ${this._renderTable()} ${this._selected?this._renderDetails(this._selected):c}
              </div>`}
      </div>
    `}_renderStatus(e){if(!e)return o`<div class="card status">Loading…</div>`;let t=e.status==="capturing";return o`
      <div class="card status">
        <label class="capture">
          <input type="checkbox" .checked=${e.enabled} @change=${this._toggleCapture} />
          Capture
        </label>
        <span class="chip ${t?"ok":e.status==="off"?"":"warn"}" title=${e.status_detail||""}
          >${e.status.replace(/_/g," ")}</span
        >
        ${t&&e.capture_started?this._renderSince(e):c}
        ${e.status_detail?o`<span class="muted small">${e.status_detail}</span>`:c}
        <span class="stat"><b>${e.messages}</b> stored</span>
        <span class="stat ${e.failed?"bad":""}"><b>${e.failed}</b> failed</span>
        <span class="stat"><b>${je(e.used_bytes)}</b> / ${je(e.max_bytes)} MB</span>
        ${e.undecoded?o`<span class="stat muted clickable" title="Show them" @click=${()=>this._setFilter("undecoded",!0)}
              ><b>${e.undecoded}</b> not fully decoded</span
            >`:c}
        ${e.queue_dropped?o`<span class="stat bad"><b>${e.queue_dropped}</b> dropped</span>`:c}
        ${e.evicted?o`<span class="stat muted">${e.evicted} oldest removed</span>`:c}
        <span class="stat muted">EZSP v${e.ezsp_version??"?"}${e.outgoing_payloads_active?" \xB7 outgoing contents on":""}</span>
        <span class="spacer"></span>
        <button @click=${this._togglePause}>
          ${this._paused?`Resume${this._pending.length?` (${this._pending.length} new)`:""}`:"Pause"}
        </button>
        <button @click=${this._export} title="Download the messages that match the filters">Export</button>
        <button class="danger" @click=${this._clear}>Clear</button>
      </div>
    `}_renderSince(e){let t=e.capture_started,s=`Capturing since ${E(t)}`;e.first_ts&&e.last_ts&&(s+=`
Stored messages: ${E(e.first_ts)} \u2013 ${E(e.last_ts)}`);let i=e.first_ts&&e.first_ts-t>60;return o`<span class="stat" title=${s}
      >since <b>${S(t)}</b> · ${De(Date.now()/1e3-t)}${i?o` <span class="muted">(stored from ${S(e.first_ts)})</span>`:c}</span
    >`}_renderTabs(e){let t=e?.issues?Object.values(e.issues).reduce((s,i)=>s+i,0):0;return o`
      <div class="tabs">
        <button class="tab ${this._tab==="messages"?"active":""}" @click=${()=>this._setTab("messages")}>
          Messages
        </button>
        <button class="tab ${this._tab==="problems"?"active":""}" @click=${()=>this._setTab("problems")}>
          Problems${t?o` <span class="count">${t}</span>`:c}
        </button>
        <button class="tab ${this._tab==="statistics"?"active":""}" @click=${()=>this._setTab("statistics")}>
          Statistics
        </button>
        <button class="tab ${this._tab==="health"?"active":""}" @click=${()=>this._setTab("health")}>
          Health${this._health?.silent?.length?o` <span class="count bad-count" title="Silent devices">${this._health.silent.length}</span>`:c}
        </button>
      </div>
    `}_renderProblems(){let e=this._problems;if(!e)return o`<div class="card">Loading…</div>`;let t=this._status?.issues||{},s=e.filter(i=>this._devices[i.ieee]?.role!=="Coordinator").map(i=>({...i,problems:Object.keys(g).reduce((a,l)=>a+(i[l]||0),0),rate:i.sent?i.failed/i.sent:0})).sort((i,a)=>a.problems-i.problems||a.rate-i.rate||a.sent+a.received-(i.sent+i.received));return o`
      <div class="card problems-intro">
        ${Object.entries(g).map(([i,a])=>o`<span class="issue-sum" title=${a.text}
            ><span class="badge issue-${i}">${a.label}</span> <b>${t[i]||0}</b></span
          >`)}
        <div class="muted small">
          Exact request/reply matching needs "Record outgoing message contents" (integration options); without it,
          lost acknowledgements are only guessed ("ack lost?") and missing replies can't be detected. Click a device to
          see its problem messages.
        </div>
      </div>
      <div class="card table-wrap problems">
        <table>
          <thead>
            <tr>
              <th>Device</th>
              <th class="num">Sent</th>
              <th class="num">Received</th>
              <th class="num">Failed</th>
              <th class="num">Fail rate</th>
              ${Object.entries(g).filter(([i])=>i!=="delivery_failed").map(([i,a])=>o`<th class="num" title=${a.text}>${a.label}</th>`)}
              <th class="num" title="Average time from send confirmation to reply">Reply</th>
              <th>Last heard</th>
            </tr>
          </thead>
          <tbody>
            ${s.map(i=>o`<tr class=${i.problems?"has-problems":""} @click=${()=>this._showDeviceProblems(i.ieee)}>
                <td>${this._deviceName(i.ieee)}</td>
                <td class="num">${i.sent||""}</td>
                <td class="num">${i.received||""}</td>
                <td class="num ${i.failed?"bad":""}">${i.failed||""}</td>
                <td class="num ${i.rate>=.1?"bad":""}">${i.rate?T(i.rate):""}</td>
                ${Object.keys(g).filter(a=>a!=="delivery_failed").map(a=>o`<td class="num">${i[a]||""}</td>`)}
                <td class="num">${i.avg_latency_ms!=null?`${i.avg_latency_ms} ms`:""}</td>
                <td>${Me(i.last_heard)}</td>
              </tr>`)}
          </tbody>
        </table>
        ${s.length?c:o`<div class="empty">No messages yet.</div>`}
      </div>
    `}_coordinatorIeee(){return Object.keys(this._devices).find(e=>this._devices[e].role==="Coordinator")}_link(e){let t=this._devices[e];if(!t)return{text:"",title:""};let s=Object.values(this._devices).some(i=>i.coordinator_lqi!=null||i.parent);return t.parent?t.parent===this._coordinatorIeee()?{text:"direct",title:`Child of the coordinator (link LQI ${t.parent_lqi??"?"})`}:{text:`via ${this._deviceName(t.parent)}`,title:`Its parent is ${this._deviceName(t.parent)} (link LQI ${t.parent_lqi??"?"}). The coordinator measures the signal of the last router on the way, not of this device.`}:t.coordinator_lqi!=null?{text:"neighbor",title:`In the coordinator's neighbor table (link LQI ${t.coordinator_lqi})`}:s?t.role==="Router"?{text:"via routers",title:"Not a neighbor of the coordinator: its messages are relayed by other routers."}:{text:"",title:"Parent not known from the last network scan"}:{text:"",title:"ZHA hasn't scanned the network yet"}}_renderStatistics(){let e=this._stats;if(!e)return o`<div class="card">Loading…</div>`;let t=e.network,s=this._statsDevice,i=e.hours;return o`<div class="page">
      <div class="card filters">
        <select @change=${a=>this._setStatsWindow(a.target.value)}>
          ${Object.entries(Xe).map(([a,l])=>o`<option value=${a} ?selected=${this._statsWindow===a}>${l}</option>`)}
        </select>
        <span class="muted small"
          >${S(e.start)} – ${S(e.now)} (${De(e.now-e.start)})${this._statsWindow&&e.now-e.start<Number(this._statsWindow)-60?" \xB7 only this much is stored":""}</span
        >
        <span class="spacer"></span>
        <span class="muted small">Click a device for its own chart and message types.</span>
      </div>
      <div class="tiles">
        ${this._tile(D(t.per_hour)||t.messages,t.per_hour!=null?"messages / hour":"messages",`${t.messages} messages: ${t.received} received, ${t.sent} sent`)}
        ${this._tile(T(t.fail_rate,1)||"\u2014","of sends failed",`${t.failed} of ${t.sent} messages sent by the coordinator failed`,t.fail_rate>=.05)}
        ${this._tile(T(t.read_share),"is ZHA polling","Attribute reads ZHA sends to ask devices for values (the request and its reply), as a share of all traffic")}
        ${this._tile(t.devices,"devices heard","Devices that sent or received at least one message in this window")}
      </div>
      <div class="card chart-card">
        <div class="chart-head">
          <b>${s?this._deviceName(s):"All devices"}</b>
          <span class="muted small">messages per ${Qe(e.bucket_seconds)}</span>
          ${s?o`<button class="small-btn" @click=${()=>this._setStatsDevice(s)}>All devices</button>
                <button class="small-btn" @click=${()=>this._showDeviceMessages(s)}>Show messages</button>`:c}
          <span class="spacer"></span>
          ${this._legend()}
        </div>
        ${this._renderChart(e.timeline,e.bucket_seconds)}
      </div>
      ${s&&e.device_types?this._renderTypes(e,i):c} ${this._renderStatsTable(e)}
    </div>`}_tile(e,t,s,i=!1){return o`<div class="card tile" title=${s}>
      <div class="tile-value ${i?"bad":""}">${e}</div>
      <div class="muted small">${t}</div>
    </div>`}_colors(){return Ye[this.hass?.themes?.darkMode?"dark":"light"]}_legend(){let e=this._colors();return o`<span class="legend">
      <span><i class="swatch" style="background:${e.received}"></i>Received</span>
      <span><i class="swatch" style="background:${e.sent}"></i>Sent</span>
      <span><i class="dot" style="background:${e.failed}"></i>Failed sends</span>
    </span>`}_renderChart(e,t){if(!e?.length)return o`<div class="empty">No messages in this window.</div>`;let s=this._colors(),i=Math.max(1,...e.map(n=>n.received+n.sent)),a=tt(i),l=this._hover!=null?e[this._hover]:null,d=Math.max(1,Math.ceil(e.length/6));return o`
      <div class="chart" @mouseleave=${()=>this._hover=null}>
        <div class="y-axis">
          <span>${a}</span><span>${a/2}</span><span>0</span>
        </div>
        <div class="plot">
          <div class="grid"><i></i><i></i><i></i></div>
          <div class="cols">
            ${e.map((n,h)=>o`<div
                class="col ${this._hover===h?"hover":""}"
                @mouseenter=${()=>this._hover=h}
              >
                <div class="stack">
                  ${n.sent?o`<div class="seg ${n.received?"":"end"}" style="height:${n.sent/a*100}%;background:${s.sent}"></div>`:c}
                  ${n.received?o`<div class="seg end" style="height:${n.received/a*100}%;background:${s.received}"></div>`:c}
                </div>
                <div class="fail-row">${n.failed?o`<i class="dot" style="background:${s.failed}"></i>`:c}</div>
              </div>`)}
          </div>
          <div class="x-axis">
            ${e.map((n,h)=>o`<span>${h%d===0?S(n.t):""}</span>`)}
          </div>
          ${l?o`<div
                class="tooltip"
                style="left:${(this._hover+.5)/e.length*100}%;"
                data-side=${this._hover>e.length/2?"left":"right"}
              >
                <b>${S(l.t)} – ${S(l.t+t)}</b>
                <div><i class="swatch" style="background:${s.received}"></i>Received <b>${l.received}</b></div>
                <div><i class="swatch" style="background:${s.sent}"></i>Sent <b>${l.sent}</b></div>
                <div><i class="dot" style="background:${s.failed}"></i>Failed sends <b>${l.failed}</b></div>
              </div>`:c}
        </div>
      </div>
    `}_renderTypes(e,t){let s=e.device,i=a=>t>=1/60?` \xB7 ${D(Math.round(a/t*10)/10)}/h`:"";return o`
      <div class="card">
        <div class="section-label">
          Message types · ${this._deviceName(this._statsDevice)}
          ${s?o`<span class="muted small">${s.messages} messages${s.per_hour!=null?`, ${D(s.per_hour)} per hour`:""}</span>`:c}
        </div>
        <table class="kv types">
          ${e.device_types.map(a=>o`<tr>
              <th class="dir">${a.direction==="in"?"\u2190":"\u2192"}</th>
              <td>${a.cluster}</td>
              <td>${a.command.replace(/_/g," ")}</td>
              <td class="num"><b>${a.count}</b><span class="muted small">${i(a.count)}</span></td>
            </tr>`)}
        </table>
      </div>
    `}_renderStatsTable(e){let t=[["device","Device","",a=>this._deviceName(a.ieee)],["messages","Msgs / h","Messages sent and received per hour",a=>a.per_hour??a.messages],["share","Share","Share of all messages in this window",a=>a.share],["own_per_hour","Own / h","Messages the device sent on its own (reports, commands), not replies",a=>a.own_per_hour??a.own],["reads_per_hour","ZHA reads / h","Attribute reads ZHA sent to the device that it answered (polling)",a=>a.reads_per_hour??a.reads],["fail_rate","Failed","Share of messages sent to the device that failed",a=>a.fail_rate??-1],["latency_avg","Reply","Average time from send confirmation to the device's reply",a=>a.latency_avg??-1],["rssi_avg","RSSI","Signal of received messages as measured by the coordinator (average, weakest). It's the last hop: for a device whose messages are relayed by a router, it's that router's signal.",a=>a.rssi_avg??-999],["link","Link","How the device reached the coordinator at ZHA's last network scan",a=>this._link(a.ieee).text],["joins","Rejoins","Joins and rejoins in this window",a=>a.joins],["types","Main messages","",a=>""]],s=t.find(a=>a[0]===this._statsSort)||t[1],i=e.devices.filter(a=>this._devices[a.ieee]?.role!=="Coordinator").slice().sort((a,l)=>{let d=s[3](a),n=s[3](l);return typeof d=="string"?d.localeCompare(n):n-d});return o`
      <div class="card table-wrap stats-table">
        <table>
          <thead>
            <tr>
              ${t.map(([a,l,d])=>o`<th
                  class="${a==="device"||a==="link"||a==="types"?"":"num"} ${a==="types"?"":"sortable"} ${this._statsSort===a?"sorted":""}"
                  title=${d}
                  @click=${()=>a!=="types"&&(this._statsSort=a)}
                >
                  ${l}
                </th>`)}
            </tr>
          </thead>
          <tbody>
            ${i.map(a=>{let l=this._link(a.ieee),d=a.types.slice(0,2);return o`<tr class=${this._statsDevice===a.ieee?"selected":""} @click=${()=>this._setStatsDevice(a.ieee)}>
                <td>${this._deviceName(a.ieee)}</td>
                <td class="num">${D(a.per_hour??a.messages)}</td>
                <td class="num">${T(a.share)}</td>
                <td class="num">${D(a.own_per_hour??a.own)||""}</td>
                <td class="num">${a.reads?D(a.reads_per_hour??a.reads):""}</td>
                <td class="num ${a.fail_rate>=.1?"bad":""}" title=${a.sent?`${a.failed} of ${a.sent}`:""}>
                  ${a.fail_rate?T(a.fail_rate):a.sent?o`<span class="muted">0%</span>`:""}
                </td>
                <td class="num" title=${a.latency_max!=null?`longest ${Ne(a.latency_max)}`:""}>
                  ${Ne(a.latency_avg)}
                </td>
                <td class="num" title=${a.rssi_min!=null?`${a.rssi_min} to ${a.rssi_max} dBm, LQI ${a.lqi_avg}`:""}>
                  ${a.rssi_avg!=null?o`${Math.round(a.rssi_avg)} <span class="muted small">(${a.rssi_min})</span>`:""}
                </td>
                <td title=${l.title}>${l.text}</td>
                <td class="num ${a.joins?"bad":""}">${a.joins||""}</td>
                <td class="muted" title=${a.types.map(n=>`${n.direction==="in"?"\u2190":"\u2192"} ${n.cluster} ${n.command}: ${n.count}`).join(`
`)}>
                  ${d.map(n=>`${n.direction==="in"?"\u2190":"\u2192"} ${n.cluster} ${n.command.replace(/_/g," ")}`).join(", ")}
                </td>
              </tr>`})}
          </tbody>
        </table>
        ${i.length?c:o`<div class="empty">No messages in this window.</div>`}
      </div>
    `}_renderHealth(){let e=this._health;if(!e)return o`<div class="card">Loading…</div>`;let t=e.devices.filter(n=>this._devices[n.ieee]?.role!=="Coordinator").slice().sort((n,h)=>(oe[n.state]?.order??9)-(oe[h.state]?.order??9)||this._deviceName(n.ieee).localeCompare(this._deviceName(h.ieee))),s=t.filter(n=>n.state==="silent"),i=t.filter(n=>n.joins_24h),[a,l]=e.failures_1h||[0,0],d=(e.counters||[]).filter(n=>this._allCounters||n.since_start);return o`<div class="page">
      <div class="card health-summary">
        ${e.capturing?s.length?o`<span class="chip bad-chip">${s.length} silent</span>
                <span>${s.map(n=>this._deviceName(n.ieee)).join(", ")}</span>`:o`<span class="chip ok">ok</span> <span>No device is quieter than usual.</span>`:o`<span class="chip warn">capture off</span> <span class="muted">Health is only measured while capturing.</span>`}
        ${i.length?o`<span><b>${i.length}</b> device${i.length>1?"s":""} rejoined in 24 h</span>`:c}
        ${e.capturing&&e.failures_1h?o`<span title="Messages the coordinator sent in the last hour that failed"
              >Failed sends, last hour: <b class=${a&&l/a>=.05?"bad":""}>${l}</b> of ${a}${a?` (${T(l/a,1)})`:""}</span
            >`:c}
        <div class="muted small">
          Each device's usual interval is learned while capturing. A device is silent when it has been quiet for 3 times
          its usual interval and 1.5 times its longest gap, and at least 15 minutes (2 hours for battery devices). The
          sensors <i>ZHA Viewer silent devices</i> and <i>ZHA Viewer failed sends</i> show the same in Home Assistant.
        </div>
      </div>
      <div class="card table-wrap health-table">
        <table>
          <thead>
            <tr>
              <th>Device</th>
              <th>Type</th>
              <th>State</th>
              <th>Last heard</th>
              <th class="num" title="Typical time between messages (90th percentile of the gaps)">Usual interval</th>
              <th class="num" title="Flagged silent after this long">Silent after</th>
              <th class="num" title="Joins and rejoins, last hour / last 24 hours">Rejoins</th>
              <th title="How the device reached the coordinator at ZHA's last network scan">Link</th>
            </tr>
          </thead>
          <tbody>
            ${t.map(n=>{let h=this._devices[n.ieee]||{},u=oe[n.state]||{label:n.state,text:""},p=this._link(n.ieee),_=n.last_heard||n.last_seen;return o`<tr class="state-${n.state}" @click=${()=>this._showDeviceMessages(n.ieee)}>
                <td>${this._deviceName(n.ieee)}</td>
                <td class="muted">${[h.role==="EndDevice"?"end device":h.role?.toLowerCase(),h.power].filter(Boolean).join(", ")}</td>
                <td><span class="chip small-chip state ${n.state}" title=${u.text}>${u.label}</span></td>
                <td title=${_?E(_)+(n.last_heard?"":" (seen by ZHA before this capture)"):""}>
                  ${Me(_)}${!n.last_heard&&n.last_seen?o` <span class="muted small">(ZHA)</span>`:c}
                </td>
                <td class="num">${n.interval!=null?de(n.interval):n.samples?o`<span class="muted small">${n.samples} gaps</span>`:""}</td>
                <td class="num">${de(n.silent_after)}</td>
                <td class="num ${n.joins_1h?"bad":""}">${n.joins_24h?`${n.joins_1h} / ${n.joins_24h}`:""}</td>
                <td title=${p.title}>${p.text}</td>
              </tr>`})}
          </tbody>
        </table>
      </div>
      <div class="card counters">
        <div class="section-label">
          Coordinator counters
          <label class="small"
            ><input type="checkbox" .checked=${this._allCounters} @change=${n=>this._allCounters=n.target.checked} />
            Show unchanged</label
          >
        </div>
        ${e.counters?.length?o`<table class="kv counter-table">
              <thead>
                <tr>
                  <th>Counter</th>
                  <th class="num">Total</th>
                  <th class="num">Since capture start</th>
                  <th class="num">Last hour</th>
                  <th class="num">Last 5 min</th>
                </tr>
              </thead>
              ${d.map(n=>o`<tr>
                  <th title=${n.group}>${n.name.replace(/_/g," ").toLowerCase()} <span class="muted small">${n.group}</span></th>
                  <td class="num">${n.value}</td>
                  <td class="num">${n.since_start||""}</td>
                  <td class="num">${n.last_hour||""}</td>
                  <td class="num">${n.last_5min||""}</td>
                </tr>`)}
            </table>
            <div class="muted small">
              Kept by the radio library (bellows/zigpy), which reads them from the dongle itself; reading them sends
              nothing over Zigbee.${d.length?"":" No counter has changed since capturing started."}
            </div>`:o`<div class="muted small">
              ${e.capturing?"Read once a minute: the first reading comes within a minute.":"Read only while capturing."}
            </div>`}
      </div>
    </div>`}_renderFilters(){let e=this._filters;return o`
      <div class="card filters">
        <select .value=${e.ieee} @change=${t=>this._setFilter("ieee",t.target.value)}>
          <option value="">All devices</option>
          ${this._sortedDevices().map(([t,s])=>o`<option value=${t} ?selected=${e.ieee===t}>${s.name}${s.area?` (${s.area})`:""}</option>`)}
        </select>
        <select .value=${e.direction} @change=${t=>this._setFilter("direction",t.target.value)}>
          <option value="">In + out</option>
          <option value="in">Received</option>
          <option value="out">Sent</option>
        </select>
        <select .value=${e.kind} @change=${t=>this._setFilter("kind",t.target.value)}>
          ${Object.entries(Ve).map(([t,s])=>o`<option value=${t} ?selected=${e.kind===t}>${s}</option>`)}
        </select>
        <select .value=${e.issue} @change=${t=>this._setFilter("issue",t.target.value)}>
          <option value="" ?selected=${!e.issue}>Any delivery</option>
          <option value="any" ?selected=${e.issue==="any"}>Any problem</option>
          ${Object.entries(g).map(([t,s])=>o`<option value=${t} ?selected=${e.issue===t}>Problem: ${s.label}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${e.failed_only} @change=${t=>this._setFilter("failed_only",t.target.checked)} /> Failed only</label>
        <label title="Messages with unknown attributes, commands or bytes, to investigate"
          ><input type="checkbox" .checked=${e.undecoded} @change=${t=>this._setFilter("undecoded",t.target.checked)} /> Not fully
          decoded</label
        >
        <label title="The coordinator hearing its own broadcasts"
          ><input type="checkbox" .checked=${e.hide_loopback} @change=${t=>this._setFilter("hide_loopback",t.target.checked)} /> Hide loopback</label
        >
        <input
          class="search"
          type="search"
          placeholder="Search cluster, command, data, payload, IEEE…"
          .value=${e.text}
          @input=${t=>this._setFilter("text",t.target.value)}
        />
        <button ?disabled=${!this._filtersChanged()} @click=${this._clearFilters} title="Back to the default view">
          Clear filters
        </button>
      </div>
    `}_renderTable(){return o`
      <div class="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th></th>
              <th>From</th>
              <th>To</th>
              <th>Cluster</th>
              <th>Command</th>
              <th>Data</th>
              <th class="num">LQI</th>
              <th class="num">RSSI</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${this._rows.map(e=>this._renderRow(e))}
          </tbody>
        </table>
        ${!this._rows.length&&!this._loading?o`<div class="empty">No messages${this._status?.messages?" match the filters":" captured yet"}.</div>`:c}
        ${this._hasOlder?o`<button class="older" ?disabled=${this._loading} @click=${this._loadOlder}>Load older</button>`:c}
      </div>
    `}_renderRow(e){let t=e.status==="failed",s=e.direction==="in"?"\u2190":e.direction==="out"?"\u2192":"\xB7";return o`
      <tr
        class="${t?"failed":""} ${this._selected?.id===e.id?"selected":""} kind-${e.kind}"
        @click=${()=>this._selected=this._selected?.id===e.id?null:e}
      >
        <td class="mono" title=${E(e.ts)}>${Te(e.ts)}</td>
        <td class="dir" title=${ne[e.kind]||e.kind}>${s}</td>
        <td>${this._deviceName(e.src_ieee,e.src_nwk)}</td>
        <td>${this._target(e)}</td>
        <td>${this._cluster(e)}</td>
        <td>${this._command(e)}</td>
        <td class="data" title=${e.summary||""}>${this._decodeMark(e)}${e.summary||""}</td>
        <td class="num">${e.lqi??""}</td>
        <td class="num">${e.rssi??""}</td>
        <td>
          ${t?o`<span class="bad">${e.status_name||"failed"}</span>`:e.status==="ok"?"ok":""}
          ${le(e).filter(i=>i!=="delivery_failed").map(i=>o` <span class="badge issue-${i}" title=${g[i]?.text||i}>${g[i]?.label||i}</span>`)}
          ${e.pair_id&&e.latency_ms!=null?o`<span class="muted small"> ${e.latency_ms} ms</span>`:c}
        </td>
      </tr>
    `}_decodeMark(e){if(e.decode_status!=="partial"&&e.decode_status!=="raw")return c;let t=e.decoded?.issues?.join(`
`)||"";return o`<span class="mark" title=${`Not fully decoded:
${t}`}>?</span>`}_renderLinks(e){let t=le(e),s=e.direction==="out"?t.includes("ack_lost_likely")?"Heard meanwhile":"Reply":"Request";return!t.length&&!e.pair_id&&!e.first_id?c:o`
      ${t.length?o`<ul class="problems-list">
            ${t.map(i=>o`<li><span class="badge issue-${i}">${g[i]?.label||i}</span> ${g[i]?.text||""}</li>`)}
          </ul>`:c}
      <div class="links">
        ${e.pair_id?o`<a @click=${()=>this._select(e.pair_id)}>${s} #${e.pair_id}</a>${e.latency_ms!=null?o` <span class="muted">(${e.latency_ms} ms after the send was confirmed)</span>`:c}`:c}
        ${e.first_id?o`<a @click=${()=>this._select(e.first_id)}>Original #${e.first_id}</a>`:c}
      </div>
    `}_renderDecoded(e){let t=e.decoded;if(!t||!e.decode_status)return c;let s={full:"decoded",partial:"partly decoded",raw:"not decoded"}[e.decode_status],i=t.attributes||[],a=t.fields?Object.entries(t.fields):[],l=d=>d!=null&&typeof d=="object"?JSON.stringify(d):String(d);return o`
      <div class="section-label">
        Decoded${t.command?o` · <b>${t.command.replace(/_/g," ")}</b>`:c}
        <span class="chip small-chip ${e.decode_status==="full"?"ok":"warn"}">${s}</span>
      </div>
      ${i.length?o`<table class="kv attrs">
            ${i.map(d=>o`<tr>
                <th title=${d.id!=null?m(d.id):""}>
                  ${d.label||d.name||(d.id!=null?m(d.id):"all")}
                  ${d.label&&d.name?o`<div class="muted small">${d.name}</div>`:c}
                </th>
                <td>
                  ${"value"in d?o`<b>${d.scale_assumed?"~":""}${l(d.value)}${d.unit?` ${d.unit}`:""}</b>
                        ${d.raw!==d.value?o`<span class="muted"> (raw ${l(d.raw)})</span>`:c}`:"raw"in d?l(d.raw):c}
                  ${d.status&&d.status!=="SUCCESS"?o`<span class="bad">${d.status}</span>`:c}
                  ${d.min_interval!=null?o`every ${d.min_interval}–${d.max_interval} s`:c}
                  ${d.type?o`<span class="muted small"> ${d.type}</span>`:c}
                  ${d.record?o`<span class="muted small">${l(d.record)}</span>`:c}
                </td>
              </tr>`)}
          </table>`:c}
      ${a.length?o`<table class="kv">
            ${a.map(([d,n])=>o`<tr><th>${d}</th><td>${l(n)}</td></tr>`)}
          </table>`:c}
      ${t.datapoints?.length?o`<table class="kv attrs">
            ${t.datapoints.map(d=>o`<tr>
                <th>
                  ${d.names?.length?d.names.map(n=>o`<div>${n.name}${n.endpoint?o`<span class="muted small"> ep ${n.endpoint}</span>`:c}</div>`):o`<span class="muted">unnamed</span>`}
                  <div class="muted small">dp ${d.dp}</div>
                </th>
                <td>
                  ${d.names?.some(n=>"value"in n)?o`<b>${d.names.map(n=>"value"in n?l(n.value)+(n.unit?` ${n.unit}`:""):"").filter(Boolean).join(", ")}</b>
                        <span class="muted"> (raw ${l(d.raw)})</span>`:o`<b>${l(d.raw)}</b>`}
                  <span class="muted small"> ${d.type}</span>
                </td>
              </tr>`)}
          </table>`:c}
      ${t.definition?o`<div class="muted small">Definitions from ${t.definition}</div>`:c}
      ${i.some(d=>d.scale_assumed)?o`<div class="muted small">~ The device's multiplier/divisor isn't known yet, so 1 was assumed.</div>`:c}
      ${t.unparsed_hex?o`<div class="muted small">Not decoded: <span class="mono">${t.unparsed_hex}</span></div>`:c}
      ${t.issues?.length?o`<ul class="issues">
            ${t.issues.map(d=>o`<li>${d}</li>`)}
          </ul>`:c}
    `}_renderDevice(e){let t=e.direction==="out"?e.dst_ieee:e.src_ieee,s=t&&this._devices[t];if(!s||s.role==="Coordinator")return c;let i=[["Name",s.name+(s.area?` (${s.area})`:"")],["Model",[s.manufacturer,s.model].filter(Boolean).join(" \xB7 ")],["Type",[s.role,s.power].filter(Boolean).join(", ")],["Quirk",s.quirk||"none"]].filter(([,a])=>a);return o`
      <div class="section-label">Device</div>
      <table class="kv">
        ${i.map(([a,l])=>o`<tr><th>${a}</th><td>${l}</td></tr>`)}
      </table>
    `}_renderDetails(e){let t=[["Time",E(e.ts)+" \xB7 "+Te(e.ts)],["Type",ne[e.kind]||e.kind],["From",`${this._deviceName(e.src_ieee,e.src_nwk)}  ${e.src_ieee||""} ${m(e.src_nwk)}`],["To",`${this._target(e)}  ${e.dst_ieee||""} ${m(e.dst_nwk)}`],["Delivery",e.dst_mode],["Profile / cluster",e.profile!=null?`${m(e.profile)} / ${m(e.cluster)} ${e.cluster_name||""}`:null],["Endpoints",e.src_ep!=null?`${e.src_ep} \u2192 ${e.dst_ep}`:null],["Frame",[e.frame_kind,e.zcl_direction?.replace("_"," ")].filter(Boolean).join(", ")],["Command",e.command_id!=null?`0x${e.command_id.toString(16).padStart(2,"0")} ${e.command_name||""}`:null],["Manufacturer",e.manufacturer!=null?m(e.manufacturer):null],["TSN / APS seq",[e.tsn,e.aps_seq].map(i=>i??"\u2013").join(" / ")],["LQI / RSSI",e.lqi!=null?`${e.lqi} / ${e.rssi} dBm`:null],["Status",e.status?`${e.status} ${e.status_name||""} ${e.status_code!=null?`(0x${e.status_code.toString(16)})`:""}`:null],["Relays",e.relays?e.relays.map(i=>this._nameForNwk(i)).join(" \u2192 ")||"direct":null],["EZSP type",e.ezsp_type],["Detail",e.detail?JSON.stringify(e.detail):null]].filter(([,i])=>i!=null&&i!==""),s=e.payload_hex?e.payload_hex.match(/.{1,2}/g).join(" "):null;return o`
      <div class="card details">
        <div class="details-head">
          <b>Message #${e.id}</b>
          <button @click=${()=>this._selected=null}>Close</button>
        </div>
        ${this._renderLinks(e)} ${this._renderDecoded(e)} ${this._renderDevice(e)}
        <div class="section-label">Message</div>
        <table class="kv">
          ${t.map(([i,a])=>o`<tr><th>${i}</th><td>${a}</td></tr>`)}
        </table>
        ${s?o`<div class="payload-label">Payload (${e.payload_len} bytes)</div>
              <pre class="payload">${s}</pre>`:e.kind==="tx"?o`<div class="muted small">
                Contents of sent messages are not recorded. You can turn on "Record outgoing message contents" in the
                integration options (read the caution there first).
              </div>`:c}
      </div>
    `}static styles=Z`
    :host {
      display: block;
      height: 100%;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
      font-size: 14px;
    }
    .toolbar {
      display: flex;
      align-items: center;
      height: var(--header-height, 56px);
      padding: 0 12px;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, #fff);
      border-bottom: var(--app-header-border-bottom, none);
      box-sizing: border-box;
    }
    .title {
      font-size: 20px;
      margin-left: 8px;
    }
    .content {
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      height: calc(100% - var(--header-height, 56px));
      box-sizing: border-box;
    }
    .card {
      background: var(--card-background-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color);
      padding: 8px 12px;
    }
    .status,
    .filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
    }
    .spacer {
      flex: 1;
    }
    .chip {
      padding: 2px 10px;
      border-radius: 12px;
      background: var(--disabled-color, #999);
      color: #fff;
      font-size: 12px;
      text-transform: capitalize;
    }
    .chip.ok {
      background: var(--success-color, #43a047);
    }
    .chip.warn {
      background: var(--warning-color, #ffa600);
    }
    .bad {
      color: var(--error-color, #db4437);
    }
    .muted {
      color: var(--secondary-text-color);
    }
    .small {
      font-size: 12px;
    }
    button {
      background: transparent;
      color: var(--primary-color);
      border: 1px solid var(--primary-color);
      border-radius: 6px;
      padding: 4px 12px;
      cursor: pointer;
      font: inherit;
    }
    button.danger {
      color: var(--error-color, #db4437);
      border-color: var(--error-color, #db4437);
    }
    select,
    input.search {
      background: var(--card-background-color);
      color: var(--primary-text-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      padding: 4px 8px;
      font: inherit;
    }
    input.search {
      flex: 1;
      min-width: 200px;
    }
    .main {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 1fr;
      /* One row that may shrink below its content, so the table scrolls inside it. */
      grid-template-rows: minmax(0, 1fr);
      gap: 12px;
    }
    .main.with-details {
      grid-template-columns: minmax(0, 1fr) 380px;
    }
    .table-wrap {
      overflow: auto;
      padding: 0;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    thead th {
      position: sticky;
      top: 0;
      background: var(--card-background-color);
      text-align: left;
      font-weight: 500;
      color: var(--secondary-text-color);
      border-bottom: 1px solid var(--divider-color);
      padding: 6px 8px;
      white-space: nowrap;
    }
    tbody td {
      padding: 4px 8px;
      border-bottom: 1px solid var(--divider-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 260px;
    }
    tbody tr {
      cursor: pointer;
    }
    tbody tr:hover {
      background: var(--secondary-background-color);
    }
    tbody tr.selected {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
    }
    tbody tr.failed td {
      color: var(--error-color, #db4437);
    }
    tbody tr.kind-join td,
    tbody tr.kind-route_error td {
      font-style: italic;
    }
    .mono,
    .payload {
      font-family: var(--code-font-family, ui-monospace, monospace);
    }
    .num {
      text-align: right;
    }
    .dir {
      text-align: center;
      font-weight: bold;
    }
    .empty {
      padding: 24px;
      text-align: center;
      color: var(--secondary-text-color);
    }
    .older {
      margin: 8px auto;
      display: block;
    }
    .details {
      overflow: auto;
      /* Stays in view even if the page itself scrolls. */
      position: sticky;
      top: 0;
      align-self: start;
      max-height: calc(100vh - var(--header-height, 56px) - 24px);
      box-sizing: border-box;
    }
    .section-label {
      margin: 12px 0 4px;
      color: var(--secondary-text-color);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .details-head + .section-label {
      margin-top: 0;
    }
    .small-chip {
      font-size: 11px;
      padding: 0 8px;
      text-transform: none;
    }
    td.data {
      max-width: 360px;
    }
    .mark {
      display: inline-block;
      width: 16px;
      height: 16px;
      line-height: 16px;
      margin-right: 6px;
      border-radius: 50%;
      background: var(--warning-color, #ffa600);
      color: #fff;
      font-size: 11px;
      font-weight: bold;
      text-align: center;
    }
    .issues {
      margin: 6px 0 0;
      padding-left: 18px;
      color: var(--warning-color, #ffa600);
    }
    .tabs {
      display: flex;
      gap: 4px;
      margin-bottom: -4px;
    }
    .tab {
      border: none;
      border-bottom: 2px solid transparent;
      border-radius: 0;
      color: var(--secondary-text-color);
      padding: 6px 14px;
    }
    .tab.active {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
    }
    .count {
      background: var(--warning-color, #ffa600);
      color: #fff;
      border-radius: 10px;
      padding: 0 6px;
      font-size: 11px;
    }
    .badge {
      display: inline-block;
      padding: 0 6px;
      border-radius: 8px;
      font-size: 11px;
      color: #fff;
      background: var(--secondary-text-color);
      font-style: normal;
    }
    .badge.issue-ack_lost,
    .badge.issue-ack_lost_likely {
      background: var(--warning-color, #ffa600);
    }
    .badge.issue-delivery_failed,
    .badge.issue-no_reply,
    .badge.issue-burst {
      background: var(--error-color, #db4437);
    }
    .badge.issue-retry,
    .badge.issue-duplicate {
      background: var(--info-color, #039be5);
    }
    .problems-intro {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      align-items: center;
    }
    .problems-intro .muted {
      flex-basis: 100%;
    }
    .problems {
      flex: 1;
      min-height: 0;
    }
    .problems tbody tr.has-problems td:first-child {
      font-weight: 500;
    }
    .problems-list {
      margin: 0 0 8px;
      padding-left: 0;
      list-style: none;
    }
    .problems-list li {
      margin-bottom: 4px;
    }
    .links {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 4px;
    }
    .links a {
      color: var(--primary-color);
      cursor: pointer;
      text-decoration: underline;
    }
    .clickable {
      cursor: pointer;
      text-decoration: underline dotted;
    }
    .details-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .kv th {
      text-align: left;
      font-weight: 500;
      color: var(--secondary-text-color);
      padding: 2px 8px 2px 0;
      vertical-align: top;
      white-space: nowrap;
    }
    .kv td {
      padding: 2px 0;
      word-break: break-all;
    }
    .payload-label {
      margin-top: 12px;
      color: var(--secondary-text-color);
    }
    .payload {
      white-space: pre-wrap;
      word-break: break-all;
      background: var(--secondary-background-color);
      padding: 8px;
      border-radius: 6px;
      margin: 4px 0 0;
    }
    .error {
      background: var(--error-color, #db4437);
      color: #fff;
      padding: 8px 12px;
      border-radius: 8px;
    }
    .capture {
      font-weight: 500;
    }
    .content {
      overflow-y: auto;
    }
    .page {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
    }
    .tile-value {
      font-size: 24px;
      font-weight: 500;
    }
    .chart-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 12px;
      margin-bottom: 8px;
    }
    .small-btn {
      padding: 1px 8px;
      font-size: 12px;
    }
    .legend {
      display: flex;
      gap: 14px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .swatch {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 2px;
      margin-right: 5px;
      vertical-align: -1px;
    }
    .dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 5px;
    }
    .chart {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 6px;
      height: 220px;
    }
    .y-axis {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-end;
      padding-bottom: 30px;
      font-size: 11px;
      color: var(--secondary-text-color);
      line-height: 1;
      margin-top: -5px;
    }
    .plot {
      position: relative;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .grid {
      position: absolute;
      inset: 0 0 30px 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      pointer-events: none;
    }
    .grid i {
      border-top: 1px solid var(--divider-color);
    }
    .cols {
      flex: 1;
      display: flex;
      gap: 2px;
      min-height: 0;
      position: relative;
    }
    .col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      border-radius: 4px 4px 0 0;
    }
    .col.hover {
      background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
    }
    .stack {
      flex: 1;
      display: flex;
      flex-direction: column-reverse;
      gap: 2px;
      min-height: 0;
    }
    .seg {
      flex: none;
      min-height: 1px;
    }
    .seg.end {
      border-radius: 4px 4px 0 0;
    }
    .fail-row {
      height: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-top: 1px solid var(--secondary-text-color);
    }
    .fail-row .dot {
      margin: 0;
    }
    .x-axis {
      display: flex;
      gap: 2px;
      height: 16px;
      font-size: 11px;
      color: var(--secondary-text-color);
    }
    .x-axis span {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: visible;
    }
    .tooltip {
      position: absolute;
      top: 4px;
      transform: translateX(10px);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      padding: 6px 10px;
      font-size: 12px;
      pointer-events: none;
      white-space: nowrap;
      z-index: 2;
    }
    .tooltip[data-side="left"] {
      transform: translateX(calc(-100% - 10px));
    }
    .tooltip div {
      margin-top: 2px;
    }
    .types {
      width: auto;
    }
    .types td {
      padding-right: 24px;
      word-break: normal;
    }
    th.sortable {
      cursor: pointer;
    }
    th.sorted {
      color: var(--primary-color);
    }
    .stats-table td:last-child {
      max-width: 420px;
    }
    .health-summary {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      align-items: center;
    }
    .health-summary .muted {
      flex-basis: 100%;
    }
    .chip.bad-chip,
    .chip.state.silent,
    .count.bad-count {
      background: var(--error-color, #db4437);
    }
    .chip.state.ok {
      background: var(--success-color, #43a047);
    }
    .chip.state.not_heard {
      background: var(--warning-color, #ffa600);
    }
    .health-table tr.state-silent td:first-child {
      font-weight: 500;
      color: var(--error-color, #db4437);
    }
    .counters label {
      margin-left: auto;
    }
    .counter-table {
      width: auto;
    }
    .counter-table td {
      padding-left: 24px;
      word-break: normal;
    }
    .counter-table thead th {
      position: static;
    }
    @media (max-width: 900px) {
      .main.with-details {
        grid-template-columns: 1fr;
      }
      /* Narrow screens: the details float over the bottom of the list. */
      .details {
        position: fixed;
        left: 8px;
        right: 8px;
        bottom: 8px;
        max-height: 60vh;
        z-index: 5;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
      }
    }
  `};customElements.define("zha-viewer-panel",ce);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
