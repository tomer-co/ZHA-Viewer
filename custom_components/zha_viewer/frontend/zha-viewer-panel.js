var z=globalThis,W=z.ShadowRoot&&(z.ShadyCSS===void 0||z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Z=Symbol(),pe=new WeakMap,D=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==Z)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(W&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=pe.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&pe.set(t,e))}return e}toString(){return this.cssText}},ue=r=>new D(typeof r=="string"?r:r+"",void 0,Z),K=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((i,s,o)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[o+1],r[0]);return new D(t,r,Z)},_e=(r,e)=>{if(W)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=z.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,r.appendChild(i)}},V=W?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return ue(t)})(r):r;var{is:Pe,defineProperty:Re,getOwnPropertyDescriptor:Le,getOwnPropertyNames:He,getOwnPropertySymbols:Ue,getPrototypeOf:ze}=Object,F=globalThis,me=F.trustedTypes,We=me?me.emptyScript:"",Fe=F.reactiveElementPolyfillSupport,N=(r,e)=>r,J={toAttribute(r,e){switch(e){case Boolean:r=r?We:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},ge=(r,e)=>!Pe(r,e),$e={attribute:!0,type:String,converter:J,reflect:!1,useDefault:!1,hasChanged:ge};Symbol.metadata??=Symbol("metadata"),F.litPropertyMetadata??=new WeakMap;var f=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=$e){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Re(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:o}=Le(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let n=s?.call(this);o?.call(this,a),this.requestUpdate(e,n,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??$e}static _$Ei(){if(this.hasOwnProperty(N("elementProperties")))return;let e=ze(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(N("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(N("properties"))){let t=this.properties,i=[...He(t),...Ue(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(V(s))}else e!==void 0&&t.push(V(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return _e(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:J).toAttribute(t,i.type);this._$Em=e,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let o=i.getPropertyOptions(s),a=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:J;this._$Em=s;let n=a.fromAttribute(t,o.type);this[s]=n??this._$Ej?.get(s)??n,this._$Em=null}}requestUpdate(e,t,i,s=!1,o){if(e!==void 0){let a=this.constructor;if(s===!1&&(o=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??ge)(o,t)||i.useDefault&&i.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:o},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),o!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,o]of i){let{wrapped:a}=o,n=this[s];a!==!0||this._$AL.has(s)||n===void 0||this.C(s,void 0,o,n)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};f.elementStyles=[],f.shadowRootOptions={mode:"open"},f[N("elementProperties")]=new Map,f[N("finalized")]=new Map,Fe?.({ReactiveElement:f}),(F.reactiveElementVersions??=[]).push("2.1.2");var se=globalThis,fe=r=>r,I=se.trustedTypes,be=I?I.createPolicy("lit-html",{createHTML:r=>r}):void 0,Se="$lit$",b=`lit$${Math.random().toFixed(9).slice(2)}$`,Ae="?"+b,Ie=`<${Ae}>`,w=document,M=()=>w.createComment(""),P=r=>r===null||typeof r!="object"&&typeof r!="function",ie=Array.isArray,Be=r=>ie(r)||typeof r?.[Symbol.iterator]=="function",Q=`[ 	
\f\r]`,O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ve=/-->/g,ye=/>/g,y=RegExp(`>|${Q}(?:([^\\s"'>=/]+)(${Q}*=${Q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),xe=/'/g,we=/"/g,Ce=/^(?:script|style|textarea|title)$/i,ae=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),l=ae(1),nt=ae(2),ot=ae(3),k=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),ke=new WeakMap,x=w.createTreeWalker(w,129);function Ee(r,e){if(!ie(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return be!==void 0?be.createHTML(e):e}var qe=(r,e)=>{let t=r.length-1,i=[],s,o=e===2?"<svg>":e===3?"<math>":"",a=O;for(let n=0;n<t;n++){let c=r[n],u,d,p=-1,$=0;for(;$<c.length&&(a.lastIndex=$,d=a.exec(c),d!==null);)$=a.lastIndex,a===O?d[1]==="!--"?a=ve:d[1]!==void 0?a=ye:d[2]!==void 0?(Ce.test(d[2])&&(s=RegExp("</"+d[2],"g")),a=y):d[3]!==void 0&&(a=y):a===y?d[0]===">"?(a=s??O,p=-1):d[1]===void 0?p=-2:(p=a.lastIndex-d[2].length,u=d[1],a=d[3]===void 0?y:d[3]==='"'?we:xe):a===we||a===xe?a=y:a===ve||a===ye?a=O:(a=y,s=void 0);let g=a===y&&r[n+1].startsWith("/>")?" ":"";o+=a===O?c+Ie:p>=0?(i.push(u),c.slice(0,p)+Se+c.slice(p)+b+g):c+b+(p===-2?n:g)}return[Ee(r,o+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},R=class r{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let o=0,a=0,n=e.length-1,c=this.parts,[u,d]=qe(e,t);if(this.el=r.createElement(u,i),x.currentNode=this.el.content,t===2||t===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(s=x.nextNode())!==null&&c.length<n;){if(s.nodeType===1){if(s.hasAttributes())for(let p of s.getAttributeNames())if(p.endsWith(Se)){let $=d[a++],g=s.getAttribute(p).split(b),U=/([.?@])?(.*)/.exec($);c.push({type:1,index:o,name:U[2],strings:g,ctor:U[1]==="."?G:U[1]==="?"?Y:U[1]==="@"?ee:C}),s.removeAttribute(p)}else p.startsWith(b)&&(c.push({type:6,index:o}),s.removeAttribute(p));if(Ce.test(s.tagName)){let p=s.textContent.split(b),$=p.length-1;if($>0){s.textContent=I?I.emptyScript:"";for(let g=0;g<$;g++)s.append(p[g],M()),x.nextNode(),c.push({type:2,index:++o});s.append(p[$],M())}}}else if(s.nodeType===8)if(s.data===Ae)c.push({type:2,index:o});else{let p=-1;for(;(p=s.data.indexOf(b,p+1))!==-1;)c.push({type:7,index:o}),p+=b.length-1}o++}}static createElement(e,t){let i=w.createElement("template");return i.innerHTML=e,i}};function A(r,e,t=r,i){if(e===k)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,o=P(e)?void 0:e._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(r),s._$AT(r,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=A(r,s._$AS(r,e.values),s,i)),e}var X=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??w).importNode(t,!0);x.currentNode=s;let o=x.nextNode(),a=0,n=0,c=i[0];for(;c!==void 0;){if(a===c.index){let u;c.type===2?u=new L(o,o.nextSibling,this,e):c.type===1?u=new c.ctor(o,c.name,c.strings,this,e):c.type===6&&(u=new te(o,this,e)),this._$AV.push(u),c=i[++n]}a!==c?.index&&(o=x.nextNode(),a++)}return x.currentNode=w,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},L=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=A(this,e,t),P(e)?e===h||e==null||e===""?(this._$AH!==h&&this._$AR(),this._$AH=h):e!==this._$AH&&e!==k&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Be(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==h&&P(this._$AH)?this._$AA.nextSibling.data=e:this.T(w.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=R.createElement(Ee(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let o=new X(s,this),a=o.u(this.options);o.p(t),this.T(a),this._$AH=o}}_$AC(e){let t=ke.get(e.strings);return t===void 0&&ke.set(e.strings,t=new R(e)),t}k(e){ie(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let o of e)s===t.length?t.push(i=new r(this.O(M()),this.O(M()),this,this.options)):i=t[s],i._$AI(o),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=fe(e).nextSibling;fe(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,o){this.type=1,this._$AH=h,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=h}_$AI(e,t=this,i,s){let o=this.strings,a=!1;if(o===void 0)e=A(this,e,t,0),a=!P(e)||e!==this._$AH&&e!==k,a&&(this._$AH=e);else{let n=e,c,u;for(e=o[0],c=0;c<o.length-1;c++)u=A(this,n[i+c],t,c),u===k&&(u=this._$AH[c]),a||=!P(u)||u!==this._$AH[c],u===h?e=h:e!==h&&(e+=(u??"")+o[c+1]),this._$AH[c]=u}a&&!s&&this.j(e)}j(e){e===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},G=class extends C{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===h?void 0:e}},Y=class extends C{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==h)}},ee=class extends C{constructor(e,t,i,s,o){super(e,t,i,s,o),this.type=5}_$AI(e,t=this){if((e=A(this,e,t,0)??h)===k)return;let i=this._$AH,s=e===h&&i!==h||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,o=e!==h&&(i===h||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},te=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){A(this,e)}};var Ze=se.litHtmlPolyfillSupport;Ze?.(R,L),(se.litHtmlVersions??=[]).push("3.3.3");var Te=(r,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let o=t?.renderBefore??null;i._$litPart$=s=new L(e.insertBefore(M(),o),o,void 0,t??{})}return s._$AI(r),s};var re=globalThis,v=class extends f{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Te(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return k}};v._$litElement$=!0,v.finalized=!0,re.litElementHydrateSupport?.({LitElement:v});var Ke=re.litElementPolyfillSupport;Ke?.({LitElement:v});(re.litElementVersions??=[]).push("4.2.2");var ne=1e3,B=300,Ve=5e3,oe={rx:"Received",tx:"Sent",route_record:"Route record",route_error:"Route error",join:"Join / rejoin",decode_error:"Decode error",unknown:"Unknown"},Je={"":"All types",messages:"Messages (sent + received)",route:"Routing (records + errors)",join:"Joins / rejoins"},Qe={messages:["rx","tx"],route:["route_record","route_error"],join:["join"]},_={ack_lost:{label:"ack lost",text:"Sending failed, but the device answered: it received the message and only its acknowledgement was lost."},ack_lost_likely:{label:"ack lost?",text:'Sending failed, but the device sent something on the same cluster meanwhile, so it probably received it. Turn on "Record outgoing message contents" for exact matching.'},delivery_failed:{label:"failed",text:"Sending failed and nothing came back from the device."},no_reply:{label:"no reply",text:"Delivered, but the expected reply didn't arrive within 20 seconds. Requests many devices don't support (routing and binding tables) are only flagged if the device has answered one before."},retry:{label:"retry",text:"The same message was sent again (same destination, transaction number and contents)."},duplicate:{label:"duplicate",text:"The same message was received again (same source, transaction number and contents)."},burst:{label:"burst",text:"The device sent 60 or more messages of its own within a minute (normal devices send at most about 25). Usually a firmware fault or a device that keeps restarting."}},de=r=>(r.issues||"").split(",").filter(Boolean),m=r=>r==null?"":"0x"+r.toString(16).padStart(4,"0");function je(r){let e=new Date(r*1e3),t=(i,s=2)=>String(i).padStart(s,"0");return`${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}.${t(e.getMilliseconds(),3)}`}function E(r){return new Date(r*1e3).toLocaleString()}function De(r){let e=Math.floor(r/60);if(e<1)return"under a minute";if(e<60)return`${e} min`;let t=Math.floor(e/60);return t<24?`${t} h ${String(e%60).padStart(2,"0")} min`:`${Math.floor(t/24)} d ${t%24} h`}function S(r){let e=new Date(r*1e3),t=e.toDateString()===new Date().toDateString(),i=e.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});return t?i:`${e.toLocaleDateString([],{day:"numeric",month:"short"})} ${i}`}function ce(r){return r==null?"":r<90?`${Math.round(r)} s`:r<5400?`${Math.round(r/60)} min`:`${(r/3600).toFixed(1)} h`}function Ne(r){return r?`${ce(Math.max(0,Date.now()/1e3-r))} ago`:"\u2014"}var Oe=r=>r==null?"":r>=1e4?`${(r/1e3).toFixed(1)} s`:`${Math.round(r)} ms`;function Xe(r){return r===60?"minute":r===3600?"hour":r<3600?`${r/60} minutes`:`${r/3600} hours`}var T=(r,e=0)=>r==null?"":`${(r*100).toFixed(e)}%`,j=r=>r==null?"":r>=100?Math.round(r).toString():String(r),le={900:"Last 15 min",3600:"Last hour",21600:"Last 6 hours",86400:"Last 24 hours","":"All stored"},Ge=3,Ye={light:{received:"#257de0",sent:"#f47230",failed:"#dc3c3d"},dark:{received:"#338ced",sent:"#e76624",failed:"#dc3c3d"}},q={silent:{label:"silent",order:0,text:"Quiet for much longer than usual"},not_heard:{label:"not heard",order:1,text:"Nothing received from it since capturing started"},learning:{label:"learning",order:2,text:"Not heard often enough yet to know its usual interval"},ok:{label:"ok",order:3,text:"Heard within its usual interval"},not_capturing:{label:"\u2014",order:4,text:"Capture is off"}},H=Object.freeze({ieee:"",direction:"",kind:"",failed_only:!1,undecoded:!1,issue:"",hide_loopback:!0,text:""});function Me(r){return(r/1024/1024).toFixed(1)}function et(r,e){if(e.ieee&&r.src_ieee!==e.ieee&&r.dst_ieee!==e.ieee||e.direction&&r.direction!==e.direction||e.kinds&&e.kinds.length&&!e.kinds.includes(r.kind)||e.failed_only&&r.status!=="failed")return!1;if(e.issue){let i=de(r);if(e.issue==="any"?!i.length:!i.includes(e.issue))return!1}if(e.undecoded&&r.decode_status!=="partial"&&r.decode_status!=="raw"||e.cluster!=null&&r.cluster!==e.cluster||e.hide_loopback!==!1&&r.ezsp_type&&r.ezsp_type.includes("LOOPBACK"))return!1;let t=(e.text||"").trim().toLowerCase();return!(t&&![r.cluster_name,r.command_name,r.payload_hex,r.src_ieee,r.dst_ieee,r.status_name,r.summary].filter(Boolean).join(" ").toLowerCase().includes(t))}function tt(r){let e=10**Math.floor(Math.log10(r));for(let t of[1,2,4,6,8,10])if(r<=t*e)return Math.max(2,t*e);return r}var he=class extends v{static properties={hass:{attribute:!1},narrow:{type:Boolean},panel:{attribute:!1},_rows:{state:!0},_devices:{state:!0},_status:{state:!0},_filters:{state:!0},_paused:{state:!0},_pending:{state:!0},_selected:{state:!0},_error:{state:!0},_loading:{state:!0},_hasOlder:{state:!0},_tab:{state:!0},_problems:{state:!0},_stats:{state:!0},_statsWindow:{state:!0},_problemsWindow:{state:!0},_statsDevice:{state:!0},_sorts:{state:!0},_hover:{state:!0},_health:{state:!0},_allCounters:{state:!0}};constructor(){super(),this._rows=[],this._devices={},this._status=null,this._filters={...H},this._paused=!1,this._pending=[],this._selected=null,this._error="",this._loading=!1,this._hasOlder=!1,this._tab="messages",this._problems=null,this._stats=null,this._statsWindow="3600",this._problemsWindow="86400",this._statsDevice="",this._sorts={stats:{key:"messages",dir:-1}},this._hover=null,this._health=null,this._allCounters=!1,this._ticks=0,this._started=!1,this._unsub=null,this._timer=null,this._textDebounce=null}updated(e){e.has("hass")&&this.hass&&!this._started&&(this._started=!0,this._start())}connectedCallback(){super.connectedCallback(),this._started&&this._start()}disconnectedCallback(){super.disconnectedCallback(),this._stop()}async _start(){this._stop();try{await Promise.all([this._loadDevices(),this._loadStatus(),this._loadHealth(),this._loadProblems()]),await this._reload(),this._unsub=await this.hass.connection.subscribeMessage(e=>this._onRows(e.rows,e.updates),{type:"zha_viewer/subscribe"}),this._timer=setInterval(()=>{this._ticks+=1,this._loadStatus(),(this._tab==="problems"||this._ticks%12===0)&&this._loadProblems(),this._tab==="statistics"&&this._ticks%Ge===0&&this._loadStats(),(this._tab==="health"||this._ticks%12===0)&&this._loadHealth()},Ve),this._error=""}catch(e){this._error=e?.message||String(e)}}_stop(){this._unsub&&(this._unsub(),this._unsub=null),this._timer&&(clearInterval(this._timer),this._timer=null)}_apiFilters(){let e=this._filters;return{ieee:e.ieee||null,direction:e.direction||null,kinds:Qe[e.kind]||null,failed_only:e.failed_only,undecoded:e.undecoded,issue:e.issue||null,hide_loopback:e.hide_loopback,text:e.text||null}}async _loadDevices(){this._devices=await this.hass.callWS({type:"zha_viewer/devices"})}async _loadProblems(){try{let e=this._problemsWindow?Date.now()/1e3-Number(this._problemsWindow):null;this._problems=await this.hass.callWS({type:"zha_viewer/problems",filters:{hide_loopback:this._filters.hide_loopback,since:e}})}catch(e){this._error=e?.message||String(e)}}async _loadStats(){try{let e=this._statsWindow?Date.now()/1e3-Number(this._statsWindow):null;this._stats=await this.hass.callWS({type:"zha_viewer/statistics",since:e,ieee:this._statsDevice||null})}catch(e){this._error=e?.message||String(e)}}async _loadHealth(){try{this._health=await this.hass.callWS({type:"zha_viewer/health"})}catch(e){this._error=e?.message||String(e)}}async _loadStatus(){try{this._status=await this.hass.callWS({type:"zha_viewer/status"})}catch(e){this._error=e?.message||String(e)}}async _reload(){this._loading=!0;try{let e=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),limit:B});this._rows=e,this._pending=[],this._hasOlder=e.length===B}finally{this._loading=!1}}async _loadOlder(){if(this._rows.length){this._loading=!0;try{let e=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),before_id:this._rows[this._rows.length-1].id,limit:B});this._rows=[...this._rows,...e],this._hasOlder=e.length===B}finally{this._loading=!1}}}_onRows(e,t){if(t?.length&&this._applyUpdates(t),!e?.length)return;let i=this._apiFilters(),s=e.filter(a=>et(a,i)).reverse();if(!s.length)return;if(s.some(a=>a.src_ieee&&!this._devices[a.src_ieee]||a.dst_ieee&&!this._devices[a.dst_ieee])&&this._loadDevices(),this._paused){this._pending=[...s,...this._pending].slice(0,ne);return}this._rows=[...s,...this._rows].slice(0,ne)}_applyUpdates(e){let t=new Map(e.map(s=>[s.id,s])),i=s=>s.some(o=>t.has(o.id))?s.map(o=>t.get(o.id)||o):s;this._rows=i(this._rows),this._pending=i(this._pending),this._selected&&t.has(this._selected.id)&&(this._selected=t.get(this._selected.id))}async _select(e){let t=this._rows.find(i=>i.id===e)||this._pending.find(i=>i.id===e);t||(t=(await this.hass.callWS({type:"zha_viewer/get",ids:[e]}))[0]),t?this._selected=t:this._error=`Message #${e} is no longer stored.`}_setTab(e){this._tab=e,e==="problems"&&this._loadProblems(),e==="statistics"&&this._loadStats(),e==="health"&&(this._loadHealth(),this._loadDevices())}_setProblemsWindow(e){this._problemsWindow=e,this._loadProblems()}_setStatsWindow(e){this._statsWindow=e,this._loadStats()}_setStatsDevice(e){this._statsDevice=this._statsDevice===e?"":e,this._hover=null,this._loadStats()}_showDeviceMessages(e){this._filters={...H,ieee:e},this._tab="messages",this._reload()}_showDeviceProblems(e){this._filters={...this._filters,ieee:e,issue:"any"},this._tab="messages",this._reload()}_setFilter(e,t){this._filters={...this._filters,[e]:t},e==="text"?(clearTimeout(this._textDebounce),this._textDebounce=setTimeout(()=>this._reload(),300)):this._reload()}_clearFilters(){clearTimeout(this._textDebounce),this._filters={...H},this._reload()}_filtersChanged(){return Object.keys(H).some(e=>this._filters[e]!==H[e])}_togglePause(){this._paused=!this._paused,!this._paused&&this._pending.length&&(this._rows=[...this._pending,...this._rows].slice(0,ne),this._pending=[])}async _toggleCapture(e){await this.hass.callWS({type:"zha_viewer/set_capture",enabled:e.target.checked}),await this._loadStatus()}async _clear(){confirm("Delete all captured messages from memory?")&&(await this.hass.callWS({type:"zha_viewer/clear"}),this._rows=[],this._pending=[],this._selected=null,await this._loadStatus())}async _export(){let e=`/api/zha_viewer/export?filters=${encodeURIComponent(JSON.stringify(this._apiFilters()))}`,t=await this.hass.fetchWithAuth(e);if(!t.ok){this._error=`Export failed: HTTP ${t.status}`;return}let i=await t.blob(),s=/filename="([^"]+)"/.exec(t.headers.get("Content-Disposition")||"")?.[1]||"zha_viewer.jsonl",o=document.createElement("a");o.href=URL.createObjectURL(i),o.download=s,o.click(),setTimeout(()=>URL.revokeObjectURL(o.href),1e4)}_deviceName(e,t){let i=e&&this._devices[e];return i?i.role==="Coordinator"?"Coordinator":i.name:e||(t==null?"\u2014":t>=65528?`Broadcast ${m(t)}`:`NWK ${m(t)}`)}_target(e){return e.dst_mode==="multicast"?`Group ${m(e.group_id)}`:e.dst_mode==="broadcast"&&!e.dst_ieee?e.dst_nwk!=null?`Broadcast ${m(e.dst_nwk)}`:"Broadcast":this._deviceName(e.dst_ieee,e.dst_nwk)}_cluster(e){return e.kind!=="rx"&&e.kind!=="tx"?"":e.cluster_name?`${e.cluster_name}`:m(e.cluster)}_command(e){switch(e.kind){case"rx":case"tx":return e.command_name?e.command_name.replace(/_/g," "):e.command_id!=null?`cmd 0x${e.command_id.toString(16).padStart(2,"0")}`:e.kind==="tx"?"(contents not recorded)":"";case"route_record":return`via ${(e.relays||[]).map(t=>this._nameForNwk(t)).join(" \u2192 ")||"direct"}`;case"join":return(e.status_name||"").replace(/_/g," ").toLowerCase();default:return oe[e.kind]||e.kind}}_nameForNwk(e){let t=Object.entries(this._devices).find(([,i])=>i.nwk===e);return t?this._deviceName(t[0],e):`NWK ${m(e)}`}_sortRows(e,t,i){let s=this._sorts[e],o=s&&i[s.key];if(!o)return t;let a=n=>n==null||n===""||typeof n=="number"&&Number.isNaN(n);return t.map((n,c)=>[o(n),c,n]).sort(([n,c],[u,d])=>a(n)||a(u)?a(n)-a(u)||c-d:(typeof n=="string"?n.localeCompare(u,void 0,{numeric:!0}):n-u)*s.dir||c-d).map(([,,n])=>n)}_setSort(e,t,i){let s=this._sorts[e],o=s?.key===t?-s.dir:i?1:-1;this._sorts={...this._sorts,[e]:{key:t,dir:o}}}_th(e,t,i,{num:s=!1,text:o=!1,title:a=""}={}){let n=this._sorts[e],c=n?.key===t;return l`<th
      class="sortable ${s?"num":""} ${c?"sorted":""}"
      title=${a||h}
      aria-sort=${c?n.dir>0?"ascending":"descending":"none"}
      @click=${()=>this._setSort(e,t,o)}
    >${i}<span class="arrow">${c?n.dir>0?"\u25B2":"\u25BC":""}</span></th>`}_sortedDevices(){return Object.entries(this._devices).filter(([,e])=>e.role!=="Coordinator").sort((e,t)=>e[1].name.localeCompare(t[1].name))}render(){let e=this._status;return l`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Zigbee Traffic</div>
      </div>
      <div class="content ${this._tab==="messages"?"fixed":""}">
        ${this._error?l`<div class="error">${this._error}</div>`:h}
        ${this._renderStatus(e)} ${this._renderTabs(e)}
        ${this._tab==="problems"?this._renderProblems():this._tab==="statistics"?this._renderStatistics():this._tab==="health"?this._renderHealth():l`${this._renderFilters()}
              <div class="main ${this._selected?"with-details":""}">
                ${this._renderTable()} ${this._selected?this._renderDetails(this._selected):h}
              </div>`}
      </div>
    `}_renderStatus(e){if(!e)return l`<div class="card status">Loading…</div>`;let t=e.status==="capturing";return l`
      <div class="card status">
        <label class="capture">
          <input type="checkbox" .checked=${e.enabled} @change=${this._toggleCapture} />
          Capture
        </label>
        <span class="chip ${t?"ok":e.status==="off"?"":"warn"}" title=${e.status_detail||""}
          >${e.status.replace(/_/g," ")}</span
        >
        ${t&&e.capture_started?this._renderSince(e):h}
        ${e.status_detail?l`<span class="muted small">${e.status_detail}</span>`:h}
        <span class="stat"><b>${e.messages}</b> stored</span>
        <span class="stat ${e.failed?"bad":""}"><b>${e.failed}</b> failed</span>
        <span class="stat"><b>${Me(e.used_bytes)}</b> / ${Me(e.max_bytes)} MB</span>
        ${e.undecoded?l`<span class="stat muted clickable" title="Show them" @click=${()=>this._setFilter("undecoded",!0)}
              ><b>${e.undecoded}</b> not fully decoded</span
            >`:h}
        ${e.queue_dropped?l`<span class="stat bad"><b>${e.queue_dropped}</b> dropped</span>`:h}
        ${e.evicted?l`<span class="stat muted">${e.evicted} oldest removed</span>`:h}
        <span class="stat muted">EZSP v${e.ezsp_version??"?"}${e.outgoing_payloads_active?" \xB7 outgoing contents on":""}</span>
        <span class="spacer"></span>
        <button @click=${this._togglePause}>
          ${this._paused?`Resume${this._pending.length?` (${this._pending.length} new)`:""}`:"Pause"}
        </button>
        <button @click=${this._export} title="Download the messages that match the filters">Export</button>
        <button class="danger" @click=${this._clear}>Clear</button>
      </div>
    `}_renderSince(e){let t=e.capture_started,i=`Capturing since ${E(t)}`;e.first_ts&&e.last_ts&&(i+=`
Stored messages: ${E(e.first_ts)} \u2013 ${E(e.last_ts)}`);let s=e.first_ts&&e.first_ts-t>60;return l`<span class="stat" title=${i}
      >since <b>${S(t)}</b> · ${De(Date.now()/1e3-t)}${s?l` <span class="muted">(stored from ${S(e.first_ts)})</span>`:h}</span
    >`}_problemTotals(){let e=Object.fromEntries(Object.keys(_).map(t=>[t,0]));for(let t of this._problems||[])for(let i of Object.keys(_))e[i]+=t[i]||0;return e}_renderTabs(e){let t=Object.values(this._problemTotals()).reduce((s,o)=>s+o,0),i=le[this._problemsWindow]||"";return l`
      <div class="tabs">
        <button class="tab ${this._tab==="messages"?"active":""}" @click=${()=>this._setTab("messages")}>
          Messages
        </button>
        <button class="tab ${this._tab==="problems"?"active":""}" @click=${()=>this._setTab("problems")}>
          Problems${t?l` <span class="count" title=${`Problems in the ${i.toLowerCase()}`}>${t}</span>`:h}
        </button>
        <button class="tab ${this._tab==="statistics"?"active":""}" @click=${()=>this._setTab("statistics")}>
          Statistics
        </button>
        <button class="tab ${this._tab==="health"?"active":""}" @click=${()=>this._setTab("health")}>
          Health${this._health?.silent?.length?l` <span class="count bad-count" title="Silent devices">${this._health.silent.length}</span>`:h}
        </button>
      </div>
    `}_renderProblems(){let e=this._problems;if(!e)return l`<div class="card">Loading…</div>`;let t=this._problemTotals(),i=e.filter(a=>this._devices[a.ieee]?.role!=="Coordinator").map(a=>({...a,problems:Object.keys(_).reduce((n,c)=>n+(a[c]||0),0),rate:a.sent?a.failed/a.sent:0})).sort((a,n)=>n.problems-a.problems||n.rate-a.rate||n.sent+n.received-(a.sent+a.received)),s=Object.keys(_).filter(a=>a!=="delivery_failed"),o=this._sortRows("problems",i,{device:a=>this._deviceName(a.ieee),sent:a=>a.sent||0,received:a=>a.received||0,failed:a=>a.failed||0,rate:a=>a.sent?a.rate:null,...Object.fromEntries(s.map(a=>[a,n=>n[a]||0])),reply:a=>a.avg_latency_ms,heard:a=>a.last_heard});return l`
      <div class="card filters">
        <select @change=${a=>this._setProblemsWindow(a.target.value)}>
          ${Object.entries(le).map(([a,n])=>l`<option value=${a} ?selected=${this._problemsWindow===a}>${n}</option>`)}
        </select>
        <span class="muted small">Counts only messages from this window.</span>
      </div>
      <div class="card problems-intro">
        ${Object.entries(_).map(([a,n])=>l`<span class="issue-sum" title=${n.text}
            ><span class="badge issue-${a}">${n.label}</span> <b>${t[a]||0}</b></span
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
              ${this._th("problems","device","Device",{text:!0})}
              ${this._th("problems","sent","Sent",{num:!0})}
              ${this._th("problems","received","Received",{num:!0})}
              ${this._th("problems","failed","Failed",{num:!0})}
              ${this._th("problems","rate","Fail rate",{num:!0})}
              ${s.map(a=>this._th("problems",a,_[a].label,{num:!0,title:_[a].text}))}
              ${this._th("problems","reply","Reply",{num:!0,title:"Average time from send confirmation to reply"})}
              ${this._th("problems","heard","Last heard")}
            </tr>
          </thead>
          <tbody>
            ${o.map(a=>l`<tr class=${a.problems?"has-problems":""} @click=${()=>this._showDeviceProblems(a.ieee)}>
                <td>${this._deviceName(a.ieee)}</td>
                <td class="num">${a.sent||""}</td>
                <td class="num">${a.received||""}</td>
                <td class="num ${a.failed?"bad":""}">${a.failed||""}</td>
                <td class="num ${a.rate>=.1?"bad":""}">${a.rate?T(a.rate):""}</td>
                ${Object.keys(_).filter(n=>n!=="delivery_failed").map(n=>l`<td class="num">${a[n]||""}</td>`)}
                <td class="num">${a.avg_latency_ms!=null?`${a.avg_latency_ms} ms`:""}</td>
                <td>${Ne(a.last_heard)}</td>
              </tr>`)}
          </tbody>
        </table>
        ${i.length?h:l`<div class="empty">No messages in this window.</div>`}
      </div>
    `}_coordinatorIeee(){return Object.keys(this._devices).find(e=>this._devices[e].role==="Coordinator")}_link(e){let t=this._devices[e];if(!t)return{text:"",title:""};let i=Object.values(this._devices).some(s=>s.coordinator_lqi!=null||s.parent);return t.parent?t.parent===this._coordinatorIeee()?{text:"direct",title:`Child of the coordinator (link LQI ${t.parent_lqi??"?"})`}:{text:`via ${this._deviceName(t.parent)}`,title:`Its parent is ${this._deviceName(t.parent)} (link LQI ${t.parent_lqi??"?"}). The coordinator measures the signal of the last router on the way, not of this device.`}:t.coordinator_lqi!=null?{text:"neighbor",title:`In the coordinator's neighbor table (link LQI ${t.coordinator_lqi})`}:i?t.role==="Router"?{text:"via routers",title:"Not a neighbor of the coordinator: its messages are relayed by other routers."}:{text:"",title:"Parent not known from the last network scan"}:{text:"",title:"ZHA hasn't scanned the network yet"}}_renderStatistics(){let e=this._stats;if(!e)return l`<div class="card">Loading…</div>`;let t=e.network,i=this._statsDevice,s=e.hours;return l`<div class="page">
      <div class="card filters">
        <select @change=${o=>this._setStatsWindow(o.target.value)}>
          ${Object.entries(le).map(([o,a])=>l`<option value=${o} ?selected=${this._statsWindow===o}>${a}</option>`)}
        </select>
        <span class="muted small"
          >${S(e.start)} – ${S(e.now)} (${De(e.now-e.start)})${this._statsWindow&&e.now-e.start<Number(this._statsWindow)-60?" \xB7 only this much is stored":""}</span
        >
        <span class="spacer"></span>
        <span class="muted small">Click a device for its own chart and message types.</span>
      </div>
      <div class="tiles">
        ${this._tile(j(t.per_hour)||t.messages,t.per_hour!=null?"messages / hour":"messages",`${t.messages} messages: ${t.received} received, ${t.sent} sent`)}
        ${this._tile(T(t.fail_rate,1)||"\u2014","of sends failed",`${t.failed} of ${t.sent} messages sent by the coordinator failed`,t.fail_rate>=.05)}
        ${this._tile(T(t.read_share),"is ZHA polling","Attribute reads ZHA sends to ask devices for values (the request and its reply), as a share of all traffic")}
        ${this._tile(t.devices,"devices heard","Devices that sent or received at least one message in this window")}
      </div>
      <div class="card chart-card">
        <div class="chart-head">
          <b>${i?this._deviceName(i):"All devices"}</b>
          <span class="muted small">messages per ${Xe(e.bucket_seconds)}</span>
          ${i?l`<button class="small-btn" @click=${()=>this._setStatsDevice(i)}>All devices</button>
                <button class="small-btn" @click=${()=>this._showDeviceMessages(i)}>Show messages</button>`:h}
          <span class="spacer"></span>
          ${this._legend()}
        </div>
        ${this._renderChart(e.timeline,e.bucket_seconds)}
      </div>
      ${i&&e.device_types?this._renderTypes(e,s):h} ${this._renderStatsTable(e)}
    </div>`}_tile(e,t,i,s=!1){return l`<div class="card tile" title=${i}>
      <div class="tile-value ${s?"bad":""}">${e}</div>
      <div class="muted small">${t}</div>
    </div>`}_colors(){return Ye[this.hass?.themes?.darkMode?"dark":"light"]}_legend(){let e=this._colors();return l`<span class="legend">
      <span><i class="swatch" style="background:${e.received}"></i>Received</span>
      <span><i class="swatch" style="background:${e.sent}"></i>Sent</span>
      <span><i class="dot" style="background:${e.failed}"></i>Failed sends</span>
    </span>`}_renderChart(e,t){if(!e?.length)return l`<div class="empty">No messages in this window.</div>`;let i=this._colors(),s=Math.max(1,...e.map(c=>c.received+c.sent)),o=tt(s),a=this._hover!=null?e[this._hover]:null,n=Math.max(1,Math.ceil(e.length/6));return l`
      <div class="chart" @mouseleave=${()=>this._hover=null}>
        <div class="y-axis">
          <span>${o}</span><span>${o/2}</span><span>0</span>
        </div>
        <div class="plot">
          <div class="grid"><i></i><i></i><i></i></div>
          <div class="cols">
            ${e.map((c,u)=>l`<div
                class="col ${this._hover===u?"hover":""}"
                @mouseenter=${()=>this._hover=u}
              >
                <div class="stack">
                  ${c.sent?l`<div class="seg ${c.received?"":"end"}" style="height:${c.sent/o*100}%;background:${i.sent}"></div>`:h}
                  ${c.received?l`<div class="seg end" style="height:${c.received/o*100}%;background:${i.received}"></div>`:h}
                </div>
                <div class="fail-row">${c.failed?l`<i class="dot" style="background:${i.failed}"></i>`:h}</div>
              </div>`)}
          </div>
          <div class="x-axis">
            ${e.map((c,u)=>l`<span>${u%n===0?S(c.t):""}</span>`)}
          </div>
          ${a?l`<div
                class="tooltip"
                style="left:${(this._hover+.5)/e.length*100}%;"
                data-side=${this._hover>e.length/2?"left":"right"}
              >
                <b>${S(a.t)} – ${S(a.t+t)}</b>
                <div><i class="swatch" style="background:${i.received}"></i>Received <b>${a.received}</b></div>
                <div><i class="swatch" style="background:${i.sent}"></i>Sent <b>${a.sent}</b></div>
                <div><i class="dot" style="background:${i.failed}"></i>Failed sends <b>${a.failed}</b></div>
              </div>`:h}
        </div>
      </div>
    `}_renderTypes(e,t){let i=e.device,s=o=>t>=1/60?` \xB7 ${j(Math.round(o/t*10)/10)}/h`:"";return l`
      <div class="card">
        <div class="section-label">
          Message types · ${this._deviceName(this._statsDevice)}
          ${i?l`<span class="muted small">${i.messages} messages${i.per_hour!=null?`, ${j(i.per_hour)} per hour`:""}</span>`:h}
        </div>
        <table class="kv types">
          ${e.device_types.map(o=>l`<tr>
              <th class="dir">${o.direction==="in"?"\u2190":"\u2192"}</th>
              <td>${o.cluster}</td>
              <td>${o.command.replace(/_/g," ")}</td>
              <td class="num"><b>${o.count}</b><span class="muted small">${s(o.count)}</span></td>
            </tr>`)}
        </table>
      </div>
    `}_renderStatsTable(e){let t=[["device","Device","",s=>this._deviceName(s.ieee)],["messages","Msgs / h","Messages sent and received per hour",s=>s.per_hour??s.messages],["share","Share","Share of all messages in this window",s=>s.share],["own_per_hour","Own / h","Messages the device sent on its own (reports, commands), not replies",s=>s.own_per_hour??s.own],["reads_per_hour","ZHA reads / h","Attribute reads ZHA sent to the device that it answered (polling)",s=>s.reads_per_hour??s.reads],["fail_rate","Failed","Share of messages sent to the device that failed",s=>s.fail_rate],["latency_avg","Reply","Average time from send confirmation to the device's reply",s=>s.latency_avg],["rssi_avg","RSSI","Signal of received messages as measured by the coordinator (average, weakest). It's the last hop: for a device whose messages are relayed by a router, it's that router's signal.",s=>s.rssi_avg],["link","Link","How the device reached the coordinator at ZHA's last network scan",s=>this._link(s.ieee).text],["joins","Rejoins","Joins and rejoins in this window",s=>s.joins],["types","Main messages","",s=>""]],i=this._sortRows("stats",e.devices.filter(s=>this._devices[s.ieee]?.role!=="Coordinator"),Object.fromEntries(t.filter(s=>s[0]!=="types").map(s=>[s[0],s[3]])));return l`
      <div class="card table-wrap stats-table">
        <table>
          <thead>
            <tr>
              ${t.map(([s,o,a])=>s==="types"?l`<th>${o}</th>`:this._th("stats",s,o,{num:s!=="device"&&s!=="link",text:s==="device"||s==="link",title:a}))}
            </tr>
          </thead>
          <tbody>
            ${i.map(s=>{let o=this._link(s.ieee),a=s.types.slice(0,2);return l`<tr class=${this._statsDevice===s.ieee?"selected":""} @click=${()=>this._setStatsDevice(s.ieee)}>
                <td>${this._deviceName(s.ieee)}</td>
                <td class="num">${j(s.per_hour??s.messages)}</td>
                <td class="num">${T(s.share)}</td>
                <td class="num">${j(s.own_per_hour??s.own)||""}</td>
                <td class="num">${s.reads?j(s.reads_per_hour??s.reads):""}</td>
                <td class="num ${s.fail_rate>=.1?"bad":""}" title=${s.sent?`${s.failed} of ${s.sent}`:""}>
                  ${s.fail_rate?T(s.fail_rate):s.sent?l`<span class="muted">0%</span>`:""}
                </td>
                <td class="num" title=${s.latency_max!=null?`longest ${Oe(s.latency_max)}`:""}>
                  ${Oe(s.latency_avg)}
                </td>
                <td class="num" title=${s.rssi_min!=null?`${s.rssi_min} to ${s.rssi_max} dBm, LQI ${s.lqi_avg}`:""}>
                  ${s.rssi_avg!=null?l`${Math.round(s.rssi_avg)} <span class="muted small">(${s.rssi_min})</span>`:""}
                </td>
                <td title=${o.title}>${o.text}</td>
                <td class="num ${s.joins?"bad":""}">${s.joins||""}</td>
                <td class="muted" title=${s.types.map(n=>`${n.direction==="in"?"\u2190":"\u2192"} ${n.cluster} ${n.command}: ${n.count}`).join(`
`)}>
                  ${a.map(n=>`${n.direction==="in"?"\u2190":"\u2192"} ${n.cluster} ${n.command.replace(/_/g," ")}`).join(", ")}
                </td>
              </tr>`})}
          </tbody>
        </table>
        ${i.length?h:l`<div class="empty">No messages in this window.</div>`}
      </div>
    `}_renderHealth(){let e=this._health;if(!e)return l`<div class="card">Loading…</div>`;let t=e.devices.filter(d=>this._devices[d.ieee]?.role!=="Coordinator").slice().sort((d,p)=>(q[d.state]?.order??9)-(q[p.state]?.order??9)||this._deviceName(d.ieee).localeCompare(this._deviceName(p.ieee))),i=d=>{let p=this._devices[d]||{};return[p.role==="EndDevice"?"end device":p.role?.toLowerCase(),p.power].filter(Boolean).join(", ")},s=this._sortRows("health",t,{device:d=>this._deviceName(d.ieee),type:d=>i(d.ieee),state:d=>q[d.state]?.order??9,heard:d=>d.last_heard||d.last_seen,interval:d=>d.interval,silent_after:d=>d.silent_after,joins:d=>d.joins_24h?d.joins_24h*1e3+d.joins_1h:null,link:d=>this._link(d.ieee).text}),o=t.filter(d=>d.state==="silent"),a=t.filter(d=>d.joins_24h),[n,c]=e.failures_1h||[0,0],u=this._sortRows("counters",(e.counters||[]).filter(d=>this._allCounters||d.since_start),{name:d=>d.name.replace(/_/g," ").toLowerCase(),value:d=>d.value,since_start:d=>d.since_start,last_hour:d=>d.last_hour,last_5min:d=>d.last_5min});return l`<div class="page">
      <div class="card health-summary">
        ${e.capturing?o.length?l`<span class="chip bad-chip">${o.length} silent</span>
                <span>${o.map(d=>this._deviceName(d.ieee)).join(", ")}</span>`:l`<span class="chip ok">ok</span> <span>No device is quieter than usual.</span>`:l`<span class="chip warn">capture off</span> <span class="muted">Health is only measured while capturing.</span>`}
        ${a.length?l`<span><b>${a.length}</b> device${a.length>1?"s":""} rejoined in 24 h</span>`:h}
        ${e.capturing&&e.failures_1h?l`<span title="Messages the coordinator sent in the last hour that failed"
              >Failed sends, last hour: <b class=${n&&c/n>=.05?"bad":""}>${c}</b> of ${n}${n?` (${T(c/n,1)})`:""}</span
            >`:h}
        <div class="muted small">
          Each device's usual interval is learned while capturing. A device is silent when it has been quiet for 3 times
          its usual interval and 1.5 times its longest gap, and at least 15 minutes (6 hours for battery devices). The
          sensors <i>ZHA Viewer silent devices</i> and <i>ZHA Viewer failed sends</i> show the same in Home Assistant.
        </div>
      </div>
      <div class="card table-wrap health-table">
        <table>
          <thead>
            <tr>
              ${this._th("health","device","Device",{text:!0})}
              ${this._th("health","type","Type",{text:!0})}
              ${this._th("health","state","State",{text:!0})}
              ${this._th("health","heard","Last heard")}
              ${this._th("health","interval","Usual interval",{num:!0,title:"Typical time between messages (90th percentile of the gaps)"})}
              ${this._th("health","silent_after","Silent after",{num:!0,title:"Flagged silent after this long"})}
              ${this._th("health","joins","Rejoins",{num:!0,title:"Joins and rejoins, last hour / last 24 hours"})}
              ${this._th("health","link","Link",{text:!0,title:"How the device reached the coordinator at ZHA's last network scan"})}
            </tr>
          </thead>
          <tbody>
            ${s.map(d=>{let p=q[d.state]||{label:d.state,text:""},$=this._link(d.ieee),g=d.last_heard||d.last_seen;return l`<tr class="state-${d.state}" @click=${()=>this._showDeviceMessages(d.ieee)}>
                <td>${this._deviceName(d.ieee)}</td>
                <td class="muted">${i(d.ieee)}</td>
                <td><span class="chip small-chip state ${d.state}" title=${p.text}>${p.label}</span></td>
                <td title=${g?E(g)+(d.last_heard?"":" (seen by ZHA before this capture)"):""}>
                  ${Ne(g)}${!d.last_heard&&d.last_seen?l` <span class="muted small">(ZHA)</span>`:h}
                </td>
                <td class="num">${d.interval!=null?ce(d.interval):d.samples?l`<span class="muted small">${d.samples} gaps</span>`:""}</td>
                <td class="num">${ce(d.silent_after)}</td>
                <td class="num ${d.joins_1h?"bad":""}">${d.joins_24h?`${d.joins_1h} / ${d.joins_24h}`:""}</td>
                <td title=${$.title}>${$.text}</td>
              </tr>`})}
          </tbody>
        </table>
      </div>
      <div class="card counters">
        <div class="section-label">
          Coordinator counters
          <label class="small"
            ><input type="checkbox" .checked=${this._allCounters} @change=${d=>this._allCounters=d.target.checked} />
            Show unchanged</label
          >
        </div>
        ${e.counters?.length?l`<table class="kv counter-table">
              <thead>
                <tr>
                  ${this._th("counters","name","Counter",{text:!0})}
                  ${this._th("counters","value","Total",{num:!0})}
                  ${this._th("counters","since_start","Since capture start",{num:!0})}
                  ${this._th("counters","last_hour","Last hour",{num:!0})}
                  ${this._th("counters","last_5min","Last 5 min",{num:!0})}
                </tr>
              </thead>
              ${u.map(d=>l`<tr>
                  <th title=${d.group}>${d.name.replace(/_/g," ").toLowerCase()} <span class="muted small">${d.group}</span></th>
                  <td class="num">${d.value}</td>
                  <td class="num">${d.since_start||""}</td>
                  <td class="num">${d.last_hour||""}</td>
                  <td class="num">${d.last_5min||""}</td>
                </tr>`)}
            </table>
            <div class="muted small">
              Kept by the radio library (bellows/zigpy), which reads them from the dongle itself; reading them sends
              nothing over Zigbee.${u.length?"":" No counter has changed since capturing started."}
            </div>`:l`<div class="muted small">
              ${e.capturing?"Read once a minute: the first reading comes within a minute.":"Read only while capturing."}
            </div>`}
      </div>
    </div>`}_renderFilters(){let e=this._filters;return l`
      <div class="card filters">
        <select .value=${e.ieee} @change=${t=>this._setFilter("ieee",t.target.value)}>
          <option value="">All devices</option>
          ${this._sortedDevices().map(([t,i])=>l`<option value=${t} ?selected=${e.ieee===t}>${i.name}${i.area?` (${i.area})`:""}</option>`)}
        </select>
        <select .value=${e.direction} @change=${t=>this._setFilter("direction",t.target.value)}>
          <option value="">In + out</option>
          <option value="in">Received</option>
          <option value="out">Sent</option>
        </select>
        <select .value=${e.kind} @change=${t=>this._setFilter("kind",t.target.value)}>
          ${Object.entries(Je).map(([t,i])=>l`<option value=${t} ?selected=${e.kind===t}>${i}</option>`)}
        </select>
        <select .value=${e.issue} @change=${t=>this._setFilter("issue",t.target.value)}>
          <option value="" ?selected=${!e.issue}>Any delivery</option>
          <option value="any" ?selected=${e.issue==="any"}>Any problem</option>
          ${Object.entries(_).map(([t,i])=>l`<option value=${t} ?selected=${e.issue===t}>Problem: ${i.label}</option>`)}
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
    `}_renderTable(){return l`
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
        ${!this._rows.length&&!this._loading?l`<div class="empty">No messages${this._status?.messages?" match the filters":" captured yet"}.</div>`:h}
        ${this._hasOlder?l`<button class="older" ?disabled=${this._loading} @click=${this._loadOlder}>Load older</button>`:h}
      </div>
    `}_renderRow(e){let t=e.status==="failed",i=e.direction==="in"?"\u2190":e.direction==="out"?"\u2192":"\xB7";return l`
      <tr
        class="${t?"failed":""} ${this._selected?.id===e.id?"selected":""} kind-${e.kind}"
        @click=${()=>this._selected=this._selected?.id===e.id?null:e}
      >
        <td class="mono" title=${E(e.ts)}>${je(e.ts)}</td>
        <td class="dir" title=${oe[e.kind]||e.kind}>${i}</td>
        <td>${this._deviceName(e.src_ieee,e.src_nwk)}</td>
        <td>${this._target(e)}</td>
        <td>${this._cluster(e)}</td>
        <td>${this._command(e)}</td>
        <td class="data" title=${e.summary||""}>${this._decodeMark(e)}${e.summary||""}</td>
        <td class="num">${e.lqi??""}</td>
        <td class="num">${e.rssi??""}</td>
        <td>
          ${t?l`<span class="bad">${e.status_name||"failed"}</span>`:e.status==="ok"?"ok":""}
          ${de(e).filter(s=>s!=="delivery_failed").map(s=>l` <span class="badge issue-${s}" title=${_[s]?.text||s}>${_[s]?.label||s}</span>`)}
          ${e.pair_id&&e.latency_ms!=null?l`<span class="muted small"> ${e.latency_ms} ms</span>`:h}
        </td>
      </tr>
    `}_decodeMark(e){if(e.decode_status!=="partial"&&e.decode_status!=="raw")return h;let t=e.decoded?.issues?.join(`
`)||"";return l`<span class="mark" title=${`Not fully decoded:
${t}`}>?</span>`}_renderLinks(e){let t=de(e),i=e.direction==="out"?t.includes("ack_lost_likely")?"Heard meanwhile":"Reply":"Request";return!t.length&&!e.pair_id&&!e.first_id?h:l`
      ${t.length?l`<ul class="problems-list">
            ${t.map(s=>l`<li><span class="badge issue-${s}">${_[s]?.label||s}</span> ${_[s]?.text||""}</li>`)}
          </ul>`:h}
      <div class="links">
        ${e.pair_id?l`<a @click=${()=>this._select(e.pair_id)}>${i} #${e.pair_id}</a>${e.latency_ms!=null?l` <span class="muted">(${e.latency_ms} ms after the send was confirmed)</span>`:h}`:h}
        ${e.first_id?l`<a @click=${()=>this._select(e.first_id)}>Original #${e.first_id}</a>`:h}
      </div>
    `}_renderDecoded(e){let t=e.decoded;if(!t||!e.decode_status)return h;let i={full:"decoded",partial:"partly decoded",raw:"not decoded"}[e.decode_status],s=t.attributes||[],o=t.fields?Object.entries(t.fields):[],a=n=>n!=null&&typeof n=="object"?JSON.stringify(n):String(n);return l`
      <div class="section-label">
        Decoded${t.command?l` · <b>${t.command.replace(/_/g," ")}</b>`:h}
        <span class="chip small-chip ${e.decode_status==="full"?"ok":"warn"}">${i}</span>
      </div>
      ${s.length?l`<table class="kv attrs">
            ${s.map(n=>l`<tr>
                <th title=${n.id!=null?m(n.id):""}>
                  ${n.label||n.name||(n.id!=null?m(n.id):"all")}
                  ${n.label&&n.name?l`<div class="muted small">${n.name}</div>`:h}
                </th>
                <td>
                  ${"value"in n?l`<b>${n.scale_assumed?"~":""}${a(n.value)}${n.unit?` ${n.unit}`:""}</b>
                        ${n.raw!==n.value?l`<span class="muted"> (raw ${a(n.raw)})</span>`:h}`:"raw"in n?a(n.raw):h}
                  ${n.status&&n.status!=="SUCCESS"?l`<span class="bad">${n.status}</span>`:h}
                  ${n.min_interval!=null?l`every ${n.min_interval}–${n.max_interval} s`:h}
                  ${n.type?l`<span class="muted small"> ${n.type}</span>`:h}
                  ${n.record?l`<span class="muted small">${a(n.record)}</span>`:h}
                </td>
              </tr>`)}
          </table>`:h}
      ${o.length?l`<table class="kv">
            ${o.map(([n,c])=>l`<tr><th>${n}</th><td>${a(c)}</td></tr>`)}
          </table>`:h}
      ${t.datapoints?.length?l`<table class="kv attrs">
            ${t.datapoints.map(n=>l`<tr>
                <th>
                  ${n.names?.length?n.names.map(c=>l`<div>${c.name}${c.endpoint?l`<span class="muted small"> ep ${c.endpoint}</span>`:h}</div>`):l`<span class="muted">unnamed</span>`}
                  <div class="muted small">dp ${n.dp}</div>
                </th>
                <td>
                  ${n.names?.some(c=>"value"in c)?l`<b>${n.names.map(c=>"value"in c?a(c.value)+(c.unit?` ${c.unit}`:""):"").filter(Boolean).join(", ")}</b>
                        <span class="muted"> (raw ${a(n.raw)})</span>`:l`<b>${a(n.raw)}</b>`}
                  <span class="muted small"> ${n.type}</span>
                </td>
              </tr>`)}
          </table>`:h}
      ${t.definition?l`<div class="muted small">Definitions from ${t.definition}</div>`:h}
      ${s.some(n=>n.scale_assumed)?l`<div class="muted small">~ The device's multiplier/divisor isn't known yet, so 1 was assumed.</div>`:h}
      ${t.unparsed_hex?l`<div class="muted small">Not decoded: <span class="mono">${t.unparsed_hex}</span></div>`:h}
      ${t.issues?.length?l`<ul class="issues">
            ${t.issues.map(n=>l`<li>${n}</li>`)}
          </ul>`:h}
    `}_renderDevice(e){let t=e.direction==="out"?e.dst_ieee:e.src_ieee,i=t&&this._devices[t];if(!i||i.role==="Coordinator")return h;let s=[["Name",i.name+(i.area?` (${i.area})`:"")],["Model",[i.manufacturer,i.model].filter(Boolean).join(" \xB7 ")],["Type",[i.role,i.power].filter(Boolean).join(", ")],["Quirk",i.quirk||"none"]].filter(([,o])=>o);return l`
      <div class="section-label">Device</div>
      <table class="kv">
        ${s.map(([o,a])=>l`<tr><th>${o}</th><td>${a}</td></tr>`)}
      </table>
    `}_renderDetails(e){let t=[["Time",E(e.ts)+" \xB7 "+je(e.ts)],["Type",oe[e.kind]||e.kind],["From",`${this._deviceName(e.src_ieee,e.src_nwk)}  ${e.src_ieee||""} ${m(e.src_nwk)}`],["To",`${this._target(e)}  ${e.dst_ieee||""} ${m(e.dst_nwk)}`],["Delivery",e.dst_mode],["Profile / cluster",e.profile!=null?`${m(e.profile)} / ${m(e.cluster)} ${e.cluster_name||""}`:null],["Endpoints",e.src_ep!=null?`${e.src_ep} \u2192 ${e.dst_ep}`:null],["Frame",[e.frame_kind,e.zcl_direction?.replace("_"," ")].filter(Boolean).join(", ")],["Command",e.command_id!=null?`0x${e.command_id.toString(16).padStart(2,"0")} ${e.command_name||""}`:null],["Manufacturer",e.manufacturer!=null?m(e.manufacturer):null],["TSN / APS seq",[e.tsn,e.aps_seq].map(s=>s??"\u2013").join(" / ")],["LQI / RSSI",e.lqi!=null?`${e.lqi} / ${e.rssi} dBm`:null],["Status",e.status?`${e.status} ${e.status_name||""} ${e.status_code!=null?`(0x${e.status_code.toString(16)})`:""}`:null],["Relays",e.relays?e.relays.map(s=>this._nameForNwk(s)).join(" \u2192 ")||"direct":null],["EZSP type",e.ezsp_type],["Detail",e.detail?JSON.stringify(e.detail):null]].filter(([,s])=>s!=null&&s!==""),i=e.payload_hex?e.payload_hex.match(/.{1,2}/g).join(" "):null;return l`
      <div class="card details">
        <div class="details-head">
          <b>Message #${e.id}</b>
          <button @click=${()=>this._selected=null}>Close</button>
        </div>
        ${this._renderLinks(e)} ${this._renderDecoded(e)} ${this._renderDevice(e)}
        <div class="section-label">Message</div>
        <table class="kv">
          ${t.map(([s,o])=>l`<tr><th>${s}</th><td>${o}</td></tr>`)}
        </table>
        ${i?l`<div class="payload-label">Payload (${e.payload_len} bytes)</div>
              <pre class="payload">${i}</pre>`:e.kind==="tx"?l`<div class="muted small">
                Contents of sent messages are not recorded. You can turn on "Record outgoing message contents" in the
                integration options (read the caution there first).
              </div>`:h}
      </div>
    `}static styles=K`
    :host {
      display: block;
      /* The panel's container in Home Assistant has no set height, so take the screen's:
         then the log scrolls inside its own box and the page itself never scrolls. */
      height: 100vh;
      height: 100dvh;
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
      overscroll-behavior: contain;
      /* Never taller than the list beside it. Sticky in case the page scrolls after all. */
      position: sticky;
      top: 0;
      align-self: start;
      max-height: 100%;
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
    /* The log: only the table and the details scroll, each inside its own card. */
    .content.fixed {
      overflow: visible;
    }
    .content.fixed .table-wrap {
      overscroll-behavior: contain;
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
      user-select: none;
      white-space: nowrap;
    }
    th.sortable:hover {
      color: var(--primary-text-color);
    }
    th .arrow {
      display: inline-block;
      width: 1em;
      font-size: 10px;
      text-align: center;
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
  `};customElements.define("zha-viewer-panel",he);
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
