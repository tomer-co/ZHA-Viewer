var U=globalThis,M=U.ShadowRoot&&(U.ShadyCSS===void 0||U.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,j=Symbol(),st=new WeakMap,k=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==j)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(M&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=st.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&st.set(e,t))}return t}toString(){return this.cssText}},it=r=>new k(typeof r=="string"?r:r+"",void 0,j),z=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((s,i,o)=>s+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[o+1],r[0]);return new k(e,r,j)},rt=(r,t)=>{if(M)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=U.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,r.appendChild(s)}},F=M?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return it(e)})(r):r;var{is:At,defineProperty:St,getOwnPropertyDescriptor:wt,getOwnPropertyNames:kt,getOwnPropertySymbols:Et,getPrototypeOf:Ct}=Object,D=globalThis,ot=D.trustedTypes,Pt=ot?ot.emptyScript:"",Ot=D.reactiveElementPolyfillSupport,E=(r,t)=>r,I={toAttribute(r,t){switch(t){case Boolean:r=r?Pt:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},nt=(r,t)=>!At(r,t),at={attribute:!0,type:String,converter:I,reflect:!1,useDefault:!1,hasChanged:nt};Symbol.metadata??=Symbol("metadata"),D.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=at){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&St(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:o}=wt(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:i,set(a){let h=i?.call(this);o?.call(this,a),this.requestUpdate(t,h,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??at}static _$Ei(){if(this.hasOwnProperty(E("elementProperties")))return;let t=Ct(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(E("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(E("properties"))){let e=this.properties,s=[...kt(e),...Et(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(F(i))}else t!==void 0&&e.push(F(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return rt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:I).toAttribute(e,s.type);this._$Em=t,o==null?this.removeAttribute(i):this.setAttribute(i,o),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let o=s.getPropertyOptions(i),a=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:I;this._$Em=i;let h=a.fromAttribute(e,o.type);this[i]=h??this._$Ej?.get(i)??h,this._$Em=null}}requestUpdate(t,e,s,i=!1,o){if(t!==void 0){let a=this.constructor;if(i===!1&&(o=this[t]),s??=a.getPropertyOptions(t),!((s.hasChanged??nt)(o,e)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:o},a){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),o!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,o]of this._$Ep)this[i]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,o]of s){let{wrapped:a}=o,h=this[i];a!==!0||this._$AL.has(i)||h===void 0||this.C(i,void 0,o,h)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[E("elementProperties")]=new Map,$[E("finalized")]=new Map,Ot?.({ReactiveElement:$}),(D.reactiveElementVersions??=[]).push("2.1.2");var Z=globalThis,lt=r=>r,L=Z.trustedTypes,dt=L?L.createPolicy("lit-html",{createHTML:r=>r}):void 0,mt="$lit$",g=`lit$${Math.random().toFixed(9).slice(2)}$`,$t="?"+g,Rt=`<${$t}>`,x=document,P=()=>x.createComment(""),O=r=>r===null||typeof r!="object"&&typeof r!="function",G=Array.isArray,Tt=r=>G(r)||typeof r?.[Symbol.iterator]=="function",B=`[ 	
\f\r]`,C=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ct=/-->/g,ht=/>/g,v=RegExp(`>|${B}(?:([^\\s"'>=/]+)(${B}*=${B}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),pt=/'/g,ut=/"/g,ft=/^(?:script|style|textarea|title)$/i,Q=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),c=Q(1),Wt=Q(2),qt=Q(3),A=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),_t=new WeakMap,y=x.createTreeWalker(x,129);function gt(r,t){if(!G(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return dt!==void 0?dt.createHTML(t):t}var Nt=(r,t)=>{let e=r.length-1,s=[],i,o=t===2?"<svg>":t===3?"<math>":"",a=C;for(let h=0;h<e;h++){let n=r[h],p,u,d=-1,m=0;for(;m<n.length&&(a.lastIndex=m,u=a.exec(n),u!==null);)m=a.lastIndex,a===C?u[1]==="!--"?a=ct:u[1]!==void 0?a=ht:u[2]!==void 0?(ft.test(u[2])&&(i=RegExp("</"+u[2],"g")),a=v):u[3]!==void 0&&(a=v):a===v?u[0]===">"?(a=i??C,d=-1):u[1]===void 0?d=-2:(d=a.lastIndex-u[2].length,p=u[1],a=u[3]===void 0?v:u[3]==='"'?ut:pt):a===ut||a===pt?a=v:a===ct||a===ht?a=C:(a=v,i=void 0);let f=a===v&&r[h+1].startsWith("/>")?" ":"";o+=a===C?n+Rt:d>=0?(s.push(p),n.slice(0,d)+mt+n.slice(d)+g+f):n+g+(d===-2?h:f)}return[gt(r,o+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},R=class r{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let o=0,a=0,h=t.length-1,n=this.parts,[p,u]=Nt(t,e);if(this.el=r.createElement(p,s),y.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(i=y.nextNode())!==null&&n.length<h;){if(i.nodeType===1){if(i.hasAttributes())for(let d of i.getAttributeNames())if(d.endsWith(mt)){let m=u[a++],f=i.getAttribute(d).split(g),N=/([.?@])?(.*)/.exec(m);n.push({type:1,index:o,name:N[2],strings:f,ctor:N[1]==="."?q:N[1]==="?"?K:N[1]==="@"?V:w}),i.removeAttribute(d)}else d.startsWith(g)&&(n.push({type:6,index:o}),i.removeAttribute(d));if(ft.test(i.tagName)){let d=i.textContent.split(g),m=d.length-1;if(m>0){i.textContent=L?L.emptyScript:"";for(let f=0;f<m;f++)i.append(d[f],P()),y.nextNode(),n.push({type:2,index:++o});i.append(d[m],P())}}}else if(i.nodeType===8)if(i.data===$t)n.push({type:2,index:o});else{let d=-1;for(;(d=i.data.indexOf(g,d+1))!==-1;)n.push({type:7,index:o}),d+=g.length-1}o++}}static createElement(t,e){let s=x.createElement("template");return s.innerHTML=t,s}};function S(r,t,e=r,s){if(t===A)return t;let i=s!==void 0?e._$Co?.[s]:e._$Cl,o=O(t)?void 0:t._$litDirective$;return i?.constructor!==o&&(i?._$AO?.(!1),o===void 0?i=void 0:(i=new o(r),i._$AT(r,e,s)),s!==void 0?(e._$Co??=[])[s]=i:e._$Cl=i),i!==void 0&&(t=S(r,i._$AS(r,t.values),i,s)),t}var W=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??x).importNode(e,!0);y.currentNode=i;let o=y.nextNode(),a=0,h=0,n=s[0];for(;n!==void 0;){if(a===n.index){let p;n.type===2?p=new T(o,o.nextSibling,this,t):n.type===1?p=new n.ctor(o,n.name,n.strings,this,t):n.type===6&&(p=new J(o,this,t)),this._$AV.push(p),n=s[++h]}a!==n?.index&&(o=y.nextNode(),a++)}return y.currentNode=x,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},T=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=S(this,t,e),O(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==A&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Tt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&O(this._$AH)?this._$AA.nextSibling.data=t:this.T(x.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=R.createElement(gt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let o=new W(i,this),a=o.u(this.options);o.p(e),this.T(a),this._$AH=o}}_$AC(t){let e=_t.get(t.strings);return e===void 0&&_t.set(t.strings,e=new R(t)),e}k(t){G(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let o of t)i===e.length?e.push(s=new r(this.O(P()),this.O(P()),this,this.options)):s=e[i],s._$AI(o),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=lt(t).nextSibling;lt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},w=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,o){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=l}_$AI(t,e=this,s,i){let o=this.strings,a=!1;if(o===void 0)t=S(this,t,e,0),a=!O(t)||t!==this._$AH&&t!==A,a&&(this._$AH=t);else{let h=t,n,p;for(t=o[0],n=0;n<o.length-1;n++)p=S(this,h[s+n],e,n),p===A&&(p=this._$AH[n]),a||=!O(p)||p!==this._$AH[n],p===l?t=l:t!==l&&(t+=(p??"")+o[n+1]),this._$AH[n]=p}a&&!i&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},q=class extends w{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},K=class extends w{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},V=class extends w{constructor(t,e,s,i,o){super(t,e,s,i,o),this.type=5}_$AI(t,e=this){if((t=S(this,t,e,0)??l)===A)return;let s=this._$AH,i=t===l&&s!==l||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==l&&(s===l||i);i&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},J=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){S(this,t)}};var Ut=Z.litHtmlPolyfillSupport;Ut?.(R,T),(Z.litHtmlVersions??=[]).push("3.3.3");var bt=(r,t,e)=>{let s=e?.renderBefore??t,i=s._$litPart$;if(i===void 0){let o=e?.renderBefore??null;s._$litPart$=i=new T(t.insertBefore(P(),o),o,void 0,e??{})}return i._$AI(r),i};var X=globalThis,b=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=bt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return A}};b._$litElement$=!0,b.finalized=!0,X.litElementHydrateSupport?.({LitElement:b});var Mt=X.litElementPolyfillSupport;Mt?.({LitElement:b});(X.litElementVersions??=[]).push("4.2.2");var Y=1e3,H=300,Dt=5e3,tt={rx:"Received",tx:"Sent",route_record:"Route record",route_error:"Route error",join:"Join / rejoin",decode_error:"Decode error",unknown:"Unknown"},Lt={"":"All types",messages:"Messages (sent + received)",route:"Routing (records + errors)",join:"Joins / rejoins"},Ht={messages:["rx","tx"],route:["route_record","route_error"],join:["join"]},_=r=>r==null?"":"0x"+r.toString(16).padStart(4,"0");function vt(r){let t=new Date(r*1e3),e=(s,i=2)=>String(s).padStart(i,"0");return`${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}.${e(t.getMilliseconds(),3)}`}function yt(r){return new Date(r*1e3).toLocaleString()}function xt(r){return(r/1024/1024).toFixed(1)}function jt(r,t){if(t.ieee&&r.src_ieee!==t.ieee&&r.dst_ieee!==t.ieee||t.direction&&r.direction!==t.direction||t.kinds&&t.kinds.length&&!t.kinds.includes(r.kind)||t.failed_only&&r.status!=="failed"||t.cluster!=null&&r.cluster!==t.cluster||t.hide_loopback!==!1&&r.ezsp_type&&r.ezsp_type.includes("LOOPBACK"))return!1;let e=(t.text||"").trim().toLowerCase();return!(e&&![r.cluster_name,r.command_name,r.payload_hex,r.src_ieee,r.dst_ieee,r.status_name].filter(Boolean).join(" ").toLowerCase().includes(e))}var et=class extends b{static properties={hass:{attribute:!1},narrow:{type:Boolean},panel:{attribute:!1},_rows:{state:!0},_devices:{state:!0},_status:{state:!0},_filters:{state:!0},_paused:{state:!0},_pending:{state:!0},_selected:{state:!0},_error:{state:!0},_loading:{state:!0},_hasOlder:{state:!0}};constructor(){super(),this._rows=[],this._devices={},this._status=null,this._filters={ieee:"",direction:"",kind:"",failed_only:!1,hide_loopback:!0,text:""},this._paused=!1,this._pending=[],this._selected=null,this._error="",this._loading=!1,this._hasOlder=!1,this._started=!1,this._unsub=null,this._timer=null,this._textDebounce=null}updated(t){t.has("hass")&&this.hass&&!this._started&&(this._started=!0,this._start())}connectedCallback(){super.connectedCallback(),this._started&&this._start()}disconnectedCallback(){super.disconnectedCallback(),this._stop()}async _start(){this._stop();try{await Promise.all([this._loadDevices(),this._loadStatus()]),await this._reload(),this._unsub=await this.hass.connection.subscribeMessage(t=>this._onRows(t.rows),{type:"zha_viewer/subscribe"}),this._timer=setInterval(()=>this._loadStatus(),Dt),this._error=""}catch(t){this._error=t?.message||String(t)}}_stop(){this._unsub&&(this._unsub(),this._unsub=null),this._timer&&(clearInterval(this._timer),this._timer=null)}_apiFilters(){let t=this._filters;return{ieee:t.ieee||null,direction:t.direction||null,kinds:Ht[t.kind]||null,failed_only:t.failed_only,hide_loopback:t.hide_loopback,text:t.text||null}}async _loadDevices(){this._devices=await this.hass.callWS({type:"zha_viewer/devices"})}async _loadStatus(){try{this._status=await this.hass.callWS({type:"zha_viewer/status"})}catch(t){this._error=t?.message||String(t)}}async _reload(){this._loading=!0;try{let t=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),limit:H});this._rows=t,this._pending=[],this._hasOlder=t.length===H}finally{this._loading=!1}}async _loadOlder(){if(this._rows.length){this._loading=!0;try{let t=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),before_id:this._rows[this._rows.length-1].id,limit:H});this._rows=[...this._rows,...t],this._hasOlder=t.length===H}finally{this._loading=!1}}}_onRows(t){let e=this._apiFilters(),s=t.filter(o=>jt(o,e)).reverse();if(!s.length)return;if(s.some(o=>o.src_ieee&&!this._devices[o.src_ieee]||o.dst_ieee&&!this._devices[o.dst_ieee])&&this._loadDevices(),this._paused){this._pending=[...s,...this._pending].slice(0,Y);return}this._rows=[...s,...this._rows].slice(0,Y)}_setFilter(t,e){this._filters={...this._filters,[t]:e},t==="text"?(clearTimeout(this._textDebounce),this._textDebounce=setTimeout(()=>this._reload(),300)):this._reload()}_togglePause(){this._paused=!this._paused,!this._paused&&this._pending.length&&(this._rows=[...this._pending,...this._rows].slice(0,Y),this._pending=[])}async _toggleCapture(t){await this.hass.callWS({type:"zha_viewer/set_capture",enabled:t.target.checked}),await this._loadStatus()}async _clear(){confirm("Delete all captured messages from memory?")&&(await this.hass.callWS({type:"zha_viewer/clear"}),this._rows=[],this._pending=[],this._selected=null,await this._loadStatus())}async _export(){let t=`/api/zha_viewer/export?filters=${encodeURIComponent(JSON.stringify(this._apiFilters()))}`,e=await this.hass.fetchWithAuth(t);if(!e.ok){this._error=`Export failed: HTTP ${e.status}`;return}let s=await e.blob(),i=/filename="([^"]+)"/.exec(e.headers.get("Content-Disposition")||"")?.[1]||"zha_viewer.jsonl",o=document.createElement("a");o.href=URL.createObjectURL(s),o.download=i,o.click(),setTimeout(()=>URL.revokeObjectURL(o.href),1e4)}_deviceName(t,e){let s=t&&this._devices[t];return s?s.role==="Coordinator"?"Coordinator":s.name:t||(e==null?"\u2014":e>=65528?`Broadcast ${_(e)}`:`NWK ${_(e)}`)}_target(t){return t.dst_mode==="multicast"?`Group ${_(t.group_id)}`:t.dst_mode==="broadcast"&&!t.dst_ieee?t.dst_nwk!=null?`Broadcast ${_(t.dst_nwk)}`:"Broadcast":this._deviceName(t.dst_ieee,t.dst_nwk)}_cluster(t){return t.kind!=="rx"&&t.kind!=="tx"?"":t.cluster_name?`${t.cluster_name}`:_(t.cluster)}_command(t){switch(t.kind){case"rx":case"tx":return t.command_name?t.command_name.replace(/_/g," "):t.command_id!=null?`cmd 0x${t.command_id.toString(16).padStart(2,"0")}`:t.kind==="tx"?"(contents not recorded)":"";case"route_record":return`via ${(t.relays||[]).map(e=>this._nameForNwk(e)).join(" \u2192 ")||"direct"}`;case"join":return(t.status_name||"").replace(/_/g," ").toLowerCase();default:return tt[t.kind]||t.kind}}_nameForNwk(t){let e=Object.entries(this._devices).find(([,s])=>s.nwk===t);return e?this._deviceName(e[0],t):`NWK ${_(t)}`}_sortedDevices(){return Object.entries(this._devices).filter(([,t])=>t.role!=="Coordinator").sort((t,e)=>t[1].name.localeCompare(e[1].name))}render(){let t=this._status;return c`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Zigbee Traffic</div>
      </div>
      <div class="content">
        ${this._error?c`<div class="error">${this._error}</div>`:l}
        ${this._renderStatus(t)} ${this._renderFilters()}
        <div class="main ${this._selected?"with-details":""}">
          ${this._renderTable()} ${this._selected?this._renderDetails(this._selected):l}
        </div>
      </div>
    `}_renderStatus(t){if(!t)return c`<div class="card status">Loading…</div>`;let e=t.status==="capturing";return c`
      <div class="card status">
        <label class="capture">
          <input type="checkbox" .checked=${t.enabled} @change=${this._toggleCapture} />
          Capture
        </label>
        <span class="chip ${e?"ok":t.status==="off"?"":"warn"}" title=${t.status_detail||""}
          >${t.status.replace(/_/g," ")}</span
        >
        ${t.status_detail?c`<span class="muted small">${t.status_detail}</span>`:l}
        <span class="stat"><b>${t.messages}</b> stored</span>
        <span class="stat ${t.failed?"bad":""}"><b>${t.failed}</b> failed</span>
        <span class="stat"><b>${xt(t.used_bytes)}</b> / ${xt(t.max_bytes)} MB</span>
        ${t.queue_dropped?c`<span class="stat bad"><b>${t.queue_dropped}</b> dropped</span>`:l}
        ${t.evicted?c`<span class="stat muted">${t.evicted} oldest removed</span>`:l}
        <span class="stat muted">EZSP v${t.ezsp_version??"?"}${t.outgoing_payloads_active?" \xB7 outgoing contents on":""}</span>
        <span class="spacer"></span>
        <button @click=${this._togglePause}>
          ${this._paused?`Resume${this._pending.length?` (${this._pending.length} new)`:""}`:"Pause"}
        </button>
        <button @click=${this._export} title="Download the messages that match the filters">Export</button>
        <button class="danger" @click=${this._clear}>Clear</button>
      </div>
    `}_renderFilters(){let t=this._filters;return c`
      <div class="card filters">
        <select .value=${t.ieee} @change=${e=>this._setFilter("ieee",e.target.value)}>
          <option value="">All devices</option>
          ${this._sortedDevices().map(([e,s])=>c`<option value=${e} ?selected=${t.ieee===e}>${s.name}${s.area?` (${s.area})`:""}</option>`)}
        </select>
        <select .value=${t.direction} @change=${e=>this._setFilter("direction",e.target.value)}>
          <option value="">In + out</option>
          <option value="in">Received</option>
          <option value="out">Sent</option>
        </select>
        <select .value=${t.kind} @change=${e=>this._setFilter("kind",e.target.value)}>
          ${Object.entries(Lt).map(([e,s])=>c`<option value=${e} ?selected=${t.kind===e}>${s}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${t.failed_only} @change=${e=>this._setFilter("failed_only",e.target.checked)} /> Failed only</label>
        <label title="The coordinator hearing its own broadcasts"
          ><input type="checkbox" .checked=${t.hide_loopback} @change=${e=>this._setFilter("hide_loopback",e.target.checked)} /> Hide loopback</label
        >
        <input
          class="search"
          type="search"
          placeholder="Search cluster, command, payload, IEEE…"
          .value=${t.text}
          @input=${e=>this._setFilter("text",e.target.value)}
        />
      </div>
    `}_renderTable(){return c`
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
              <th class="num">LQI</th>
              <th class="num">RSSI</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${this._rows.map(t=>this._renderRow(t))}
          </tbody>
        </table>
        ${!this._rows.length&&!this._loading?c`<div class="empty">No messages${this._status?.messages?" match the filters":" captured yet"}.</div>`:l}
        ${this._hasOlder?c`<button class="older" ?disabled=${this._loading} @click=${this._loadOlder}>Load older</button>`:l}
      </div>
    `}_renderRow(t){let e=t.status==="failed",s=t.direction==="in"?"\u2190":t.direction==="out"?"\u2192":"\xB7";return c`
      <tr
        class="${e?"failed":""} ${this._selected?.id===t.id?"selected":""} kind-${t.kind}"
        @click=${()=>this._selected=this._selected?.id===t.id?null:t}
      >
        <td class="mono" title=${yt(t.ts)}>${vt(t.ts)}</td>
        <td class="dir" title=${tt[t.kind]||t.kind}>${s}</td>
        <td>${this._deviceName(t.src_ieee,t.src_nwk)}</td>
        <td>${this._target(t)}</td>
        <td>${this._cluster(t)}</td>
        <td>${this._command(t)}</td>
        <td class="num">${t.lqi??""}</td>
        <td class="num">${t.rssi??""}</td>
        <td>${e?c`<span class="bad">${t.status_name||"failed"}</span>`:t.status==="ok"?"ok":""}</td>
      </tr>
    `}_renderDetails(t){let e=[["Time",yt(t.ts)+" \xB7 "+vt(t.ts)],["Type",tt[t.kind]||t.kind],["From",`${this._deviceName(t.src_ieee,t.src_nwk)}  ${t.src_ieee||""} ${_(t.src_nwk)}`],["To",`${this._target(t)}  ${t.dst_ieee||""} ${_(t.dst_nwk)}`],["Delivery",t.dst_mode],["Profile / cluster",t.profile!=null?`${_(t.profile)} / ${_(t.cluster)} ${t.cluster_name||""}`:null],["Endpoints",t.src_ep!=null?`${t.src_ep} \u2192 ${t.dst_ep}`:null],["Frame",[t.frame_kind,t.zcl_direction?.replace("_"," ")].filter(Boolean).join(", ")],["Command",t.command_id!=null?`0x${t.command_id.toString(16).padStart(2,"0")} ${t.command_name||""}`:null],["Manufacturer",t.manufacturer!=null?_(t.manufacturer):null],["TSN / APS seq",[t.tsn,t.aps_seq].map(i=>i??"\u2013").join(" / ")],["LQI / RSSI",t.lqi!=null?`${t.lqi} / ${t.rssi} dBm`:null],["Status",t.status?`${t.status} ${t.status_name||""} ${t.status_code!=null?`(0x${t.status_code.toString(16)})`:""}`:null],["Relays",t.relays?t.relays.map(i=>this._nameForNwk(i)).join(" \u2192 ")||"direct":null],["EZSP type",t.ezsp_type],["Detail",t.detail?JSON.stringify(t.detail):null]].filter(([,i])=>i!=null&&i!==""),s=t.payload_hex?t.payload_hex.match(/.{1,2}/g).join(" "):null;return c`
      <div class="card details">
        <div class="details-head">
          <b>Message #${t.id}</b>
          <button @click=${()=>this._selected=null}>Close</button>
        </div>
        <table class="kv">
          ${e.map(([i,o])=>c`<tr><th>${i}</th><td>${o}</td></tr>`)}
        </table>
        ${s?c`<div class="payload-label">Payload (${t.payload_len} bytes)</div>
              <pre class="payload">${s}</pre>`:t.kind==="tx"?c`<div class="muted small">
                Contents of sent messages are not recorded. You can turn on "Record outgoing message contents" in the
                integration options (read the caution there first).
              </div>`:l}
      </div>
    `}static styles=z`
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
    @media (max-width: 900px) {
      .main.with-details {
        grid-template-columns: 1fr;
      }
    }
  `};customElements.define("zha-viewer-panel",et);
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
