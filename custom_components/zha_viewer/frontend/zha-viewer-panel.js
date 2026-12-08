var M=globalThis,D=M.ShadowRoot&&(M.ShadyCSS===void 0||M.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,H=Symbol(),ae=new WeakMap,E=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==H)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(D&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=ae.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&ae.set(t,e))}return e}toString(){return this.cssText}},re=a=>new E(typeof a=="string"?a:a+"",void 0,H),F=(a,...e)=>{let t=a.length===1?a[0]:e.reduce((s,i,n)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[n+1],a[0]);return new E(t,a,H)},oe=(a,e)=>{if(D)a.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),i=M.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,a.appendChild(s)}},I=D?a=>a:a=>a instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return re(t)})(a):a;var{is:Se,defineProperty:Ae,getOwnPropertyDescriptor:Ee,getOwnPropertyNames:Ce,getOwnPropertySymbols:Pe,getPrototypeOf:Oe}=Object,j=globalThis,ne=j.trustedTypes,Te=ne?ne.emptyScript:"",Re=j.reactiveElementPolyfillSupport,C=(a,e)=>a,B={toAttribute(a,e){switch(e){case Boolean:a=a?Te:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,e){let t=a;switch(e){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},de=(a,e)=>!Se(a,e),le={attribute:!0,type:String,converter:B,reflect:!1,useDefault:!1,hasChanged:de};Symbol.metadata??=Symbol("metadata"),j.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=le){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(e,s,t);i!==void 0&&Ae(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){let{get:i,set:n}=Ee(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:i,set(r){let o=i?.call(this);n?.call(this,r),this.requestUpdate(e,o,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??le}static _$Ei(){if(this.hasOwnProperty(C("elementProperties")))return;let e=Oe(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(C("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(C("properties"))){let t=this.properties,s=[...Ce(t),...Pe(t)];for(let i of s)this.createProperty(i,t[i])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,i]of t)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let i=this._$Eu(t,s);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let i of s)t.unshift(I(i))}else e!==void 0&&t.push(I(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return oe(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(i!==void 0&&s.reflect===!0){let n=(s.converter?.toAttribute!==void 0?s.converter:B).toAttribute(t,s.type);this._$Em=e,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(e,t){let s=this.constructor,i=s._$Eh.get(e);if(i!==void 0&&this._$Em!==i){let n=s.getPropertyOptions(i),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:B;this._$Em=i;let o=r.fromAttribute(t,n.type);this[i]=o??this._$Ej?.get(i)??o,this._$Em=null}}requestUpdate(e,t,s,i=!1,n){if(e!==void 0){let r=this.constructor;if(i===!1&&(n=this[e]),s??=r.getPropertyOptions(e),!((s.hasChanged??de)(n,t)||s.useDefault&&s.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:n},r){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),n!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,n]of s){let{wrapped:r}=n,o=this[i];r!==!0||this._$AL.has(i)||o===void 0||this.C(i,void 0,n,o)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[C("elementProperties")]=new Map,$[C("finalized")]=new Map,Re?.({ReactiveElement:$}),(j.reactiveElementVersions??=[]).push("2.1.2");var G=globalThis,ce=a=>a,L=G.trustedTypes,he=L?L.createPolicy("lit-html",{createHTML:a=>a}):void 0,fe="$lit$",b=`lit$${Math.random().toFixed(9).slice(2)}$`,ge="?"+b,Ne=`<${ge}>`,w=document,O=()=>w.createComment(""),T=a=>a===null||typeof a!="object"&&typeof a!="function",Q=Array.isArray,Ue=a=>Q(a)||typeof a?.[Symbol.iterator]=="function",W=`[ 	
\f\r]`,P=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,pe=/-->/g,ue=/>/g,y=RegExp(`>|${W}(?:([^\\s"'>=/]+)(${W}*=${W}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),_e=/'/g,me=/"/g,be=/^(?:script|style|textarea|title)$/i,X=a=>(e,...t)=>({_$litType$:a,strings:e,values:t}),l=X(1),Ke=X(2),Ve=X(3),k=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),$e=new WeakMap,x=w.createTreeWalker(w,129);function ve(a,e){if(!Q(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return he!==void 0?he.createHTML(e):e}var Me=(a,e)=>{let t=a.length-1,s=[],i,n=e===2?"<svg>":e===3?"<math>":"",r=P;for(let o=0;o<t;o++){let c=a[o],p,u,h=-1,m=0;for(;m<c.length&&(r.lastIndex=m,u=r.exec(c),u!==null);)m=r.lastIndex,r===P?u[1]==="!--"?r=pe:u[1]!==void 0?r=ue:u[2]!==void 0?(be.test(u[2])&&(i=RegExp("</"+u[2],"g")),r=y):u[3]!==void 0&&(r=y):r===y?u[0]===">"?(r=i??P,h=-1):u[1]===void 0?h=-2:(h=r.lastIndex-u[2].length,p=u[1],r=u[3]===void 0?y:u[3]==='"'?me:_e):r===me||r===_e?r=y:r===pe||r===ue?r=P:(r=y,i=void 0);let g=r===y&&a[o+1].startsWith("/>")?" ":"";n+=r===P?c+Ne:h>=0?(s.push(p),c.slice(0,h)+fe+c.slice(h)+b+g):c+b+(h===-2?o:g)}return[ve(a,n+(a[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},R=class a{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let n=0,r=0,o=e.length-1,c=this.parts,[p,u]=Me(e,t);if(this.el=a.createElement(p,s),x.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=x.nextNode())!==null&&c.length<o;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(fe)){let m=u[r++],g=i.getAttribute(h).split(b),U=/([.?@])?(.*)/.exec(m);c.push({type:1,index:n,name:U[2],strings:g,ctor:U[1]==="."?K:U[1]==="?"?V:U[1]==="@"?J:A}),i.removeAttribute(h)}else h.startsWith(b)&&(c.push({type:6,index:n}),i.removeAttribute(h));if(be.test(i.tagName)){let h=i.textContent.split(b),m=h.length-1;if(m>0){i.textContent=L?L.emptyScript:"";for(let g=0;g<m;g++)i.append(h[g],O()),x.nextNode(),c.push({type:2,index:++n});i.append(h[m],O())}}}else if(i.nodeType===8)if(i.data===ge)c.push({type:2,index:n});else{let h=-1;for(;(h=i.data.indexOf(b,h+1))!==-1;)c.push({type:7,index:n}),h+=b.length-1}n++}}static createElement(e,t){let s=w.createElement("template");return s.innerHTML=e,s}};function S(a,e,t=a,s){if(e===k)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl,n=T(e)?void 0:e._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(a),i._$AT(a,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=S(a,i._$AS(a,e.values),i,s)),e}var q=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??w).importNode(t,!0);x.currentNode=i;let n=x.nextNode(),r=0,o=0,c=s[0];for(;c!==void 0;){if(r===c.index){let p;c.type===2?p=new N(n,n.nextSibling,this,e):c.type===1?p=new c.ctor(n,c.name,c.strings,this,e):c.type===6&&(p=new Z(n,this,e)),this._$AV.push(p),c=s[++o]}r!==c?.index&&(n=x.nextNode(),r++)}return x.currentNode=w,i}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},N=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=S(this,e,t),T(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==k&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ue(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&T(this._$AH)?this._$AA.nextSibling.data=e:this.T(w.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=R.createElement(ve(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{let n=new q(i,this),r=n.u(this.options);n.p(t),this.T(r),this._$AH=n}}_$AC(e){let t=$e.get(e.strings);return t===void 0&&$e.set(e.strings,t=new R(e)),t}k(e){Q(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,i=0;for(let n of e)i===t.length?t.push(s=new a(this.O(O()),this.O(O()),this,this.options)):s=t[i],s._$AI(n),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=ce(e).nextSibling;ce(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},A=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,n){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=n,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=d}_$AI(e,t=this,s,i){let n=this.strings,r=!1;if(n===void 0)e=S(this,e,t,0),r=!T(e)||e!==this._$AH&&e!==k,r&&(this._$AH=e);else{let o=e,c,p;for(e=n[0],c=0;c<n.length-1;c++)p=S(this,o[s+c],t,c),p===k&&(p=this._$AH[c]),r||=!T(p)||p!==this._$AH[c],p===d?e=d:e!==d&&(e+=(p??"")+n[c+1]),this._$AH[c]=p}r&&!i&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},K=class extends A{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},V=class extends A{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},J=class extends A{constructor(e,t,s,i,n){super(e,t,s,i,n),this.type=5}_$AI(e,t=this){if((e=S(this,e,t,0)??d)===k)return;let s=this._$AH,i=e===d&&s!==d||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,n=e!==d&&(s===d||i);i&&this.element.removeEventListener(this.name,this,s),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Z=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){S(this,e)}};var De=G.litHtmlPolyfillSupport;De?.(R,N),(G.litHtmlVersions??=[]).push("3.3.3");var ye=(a,e,t)=>{let s=t?.renderBefore??e,i=s._$litPart$;if(i===void 0){let n=t?.renderBefore??null;s._$litPart$=i=new N(e.insertBefore(O(),n),n,void 0,t??{})}return i._$AI(a),i};var Y=globalThis,v=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=ye(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return k}};v._$litElement$=!0,v.finalized=!0,Y.litElementHydrateSupport?.({LitElement:v});var je=Y.litElementPolyfillSupport;je?.({LitElement:v});(Y.litElementVersions??=[]).push("4.2.2");var ee=1e3,z=300,Le=5e3,te={rx:"Received",tx:"Sent",route_record:"Route record",route_error:"Route error",join:"Join / rejoin",decode_error:"Decode error",unknown:"Unknown"},ze={"":"All types",messages:"Messages (sent + received)",route:"Routing (records + errors)",join:"Joins / rejoins"},He={messages:["rx","tx"],route:["route_record","route_error"],join:["join"]},f={ack_lost:{label:"ack lost",text:"Sending failed, but the device answered: it received the message and only its acknowledgement was lost."},ack_lost_likely:{label:"ack lost?",text:'Sending failed, but the device sent something on the same cluster meanwhile, so it probably received it. Turn on "Record outgoing message contents" for exact matching.'},delivery_failed:{label:"failed",text:"Sending failed and nothing came back from the device."},no_reply:{label:"no reply",text:"Delivered, but the expected reply didn't arrive within 20 seconds. Requests many devices don't support (routing and binding tables) are only flagged if the device has answered one before."},retry:{label:"retry",text:"The same message was sent again (same destination, transaction number and contents)."},duplicate:{label:"duplicate",text:"The same message was received again (same source, transaction number and contents)."},burst:{label:"burst",text:"The device sent 60 or more messages of its own within a minute (normal devices send at most about 25). Usually a firmware fault or a device that keeps restarting."}},se=a=>(a.issues||"").split(",").filter(Boolean),_=a=>a==null?"":"0x"+a.toString(16).padStart(4,"0");function xe(a){let e=new Date(a*1e3),t=(s,i=2)=>String(s).padStart(i,"0");return`${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}.${t(e.getMilliseconds(),3)}`}function we(a){return new Date(a*1e3).toLocaleString()}function ke(a){return(a/1024/1024).toFixed(1)}function Fe(a,e){if(e.ieee&&a.src_ieee!==e.ieee&&a.dst_ieee!==e.ieee||e.direction&&a.direction!==e.direction||e.kinds&&e.kinds.length&&!e.kinds.includes(a.kind)||e.failed_only&&a.status!=="failed")return!1;if(e.issue){let s=se(a);if(e.issue==="any"?!s.length:!s.includes(e.issue))return!1}if(e.undecoded&&a.decode_status!=="partial"&&a.decode_status!=="raw"||e.cluster!=null&&a.cluster!==e.cluster||e.hide_loopback!==!1&&a.ezsp_type&&a.ezsp_type.includes("LOOPBACK"))return!1;let t=(e.text||"").trim().toLowerCase();return!(t&&![a.cluster_name,a.command_name,a.payload_hex,a.src_ieee,a.dst_ieee,a.status_name,a.summary].filter(Boolean).join(" ").toLowerCase().includes(t))}var ie=class extends v{static properties={hass:{attribute:!1},narrow:{type:Boolean},panel:{attribute:!1},_rows:{state:!0},_devices:{state:!0},_status:{state:!0},_filters:{state:!0},_paused:{state:!0},_pending:{state:!0},_selected:{state:!0},_error:{state:!0},_loading:{state:!0},_hasOlder:{state:!0},_tab:{state:!0},_problems:{state:!0}};constructor(){super(),this._rows=[],this._devices={},this._status=null,this._filters={ieee:"",direction:"",kind:"",failed_only:!1,undecoded:!1,issue:"",hide_loopback:!0,text:""},this._paused=!1,this._pending=[],this._selected=null,this._error="",this._loading=!1,this._hasOlder=!1,this._tab="messages",this._problems=null,this._started=!1,this._unsub=null,this._timer=null,this._textDebounce=null}updated(e){e.has("hass")&&this.hass&&!this._started&&(this._started=!0,this._start())}connectedCallback(){super.connectedCallback(),this._started&&this._start()}disconnectedCallback(){super.disconnectedCallback(),this._stop()}async _start(){this._stop();try{await Promise.all([this._loadDevices(),this._loadStatus()]),await this._reload(),this._unsub=await this.hass.connection.subscribeMessage(e=>this._onRows(e.rows,e.updates),{type:"zha_viewer/subscribe"}),this._timer=setInterval(()=>{this._loadStatus(),this._tab==="problems"&&this._loadProblems()},Le),this._error=""}catch(e){this._error=e?.message||String(e)}}_stop(){this._unsub&&(this._unsub(),this._unsub=null),this._timer&&(clearInterval(this._timer),this._timer=null)}_apiFilters(){let e=this._filters;return{ieee:e.ieee||null,direction:e.direction||null,kinds:He[e.kind]||null,failed_only:e.failed_only,undecoded:e.undecoded,issue:e.issue||null,hide_loopback:e.hide_loopback,text:e.text||null}}async _loadDevices(){this._devices=await this.hass.callWS({type:"zha_viewer/devices"})}async _loadProblems(){try{this._problems=await this.hass.callWS({type:"zha_viewer/problems",filters:{hide_loopback:this._filters.hide_loopback}})}catch(e){this._error=e?.message||String(e)}}async _loadStatus(){try{this._status=await this.hass.callWS({type:"zha_viewer/status"})}catch(e){this._error=e?.message||String(e)}}async _reload(){this._loading=!0;try{let e=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),limit:z});this._rows=e,this._pending=[],this._hasOlder=e.length===z}finally{this._loading=!1}}async _loadOlder(){if(this._rows.length){this._loading=!0;try{let e=await this.hass.callWS({type:"zha_viewer/messages",filters:this._apiFilters(),before_id:this._rows[this._rows.length-1].id,limit:z});this._rows=[...this._rows,...e],this._hasOlder=e.length===z}finally{this._loading=!1}}}_onRows(e,t){if(t?.length&&this._applyUpdates(t),!e?.length)return;let s=this._apiFilters(),i=e.filter(r=>Fe(r,s)).reverse();if(!i.length)return;if(i.some(r=>r.src_ieee&&!this._devices[r.src_ieee]||r.dst_ieee&&!this._devices[r.dst_ieee])&&this._loadDevices(),this._paused){this._pending=[...i,...this._pending].slice(0,ee);return}this._rows=[...i,...this._rows].slice(0,ee)}_applyUpdates(e){let t=new Map(e.map(i=>[i.id,i])),s=i=>i.some(n=>t.has(n.id))?i.map(n=>t.get(n.id)||n):i;this._rows=s(this._rows),this._pending=s(this._pending),this._selected&&t.has(this._selected.id)&&(this._selected=t.get(this._selected.id))}async _select(e){let t=this._rows.find(s=>s.id===e)||this._pending.find(s=>s.id===e);t||(t=(await this.hass.callWS({type:"zha_viewer/get",ids:[e]}))[0]),t?this._selected=t:this._error=`Message #${e} is no longer stored.`}_setTab(e){this._tab=e,e==="problems"&&this._loadProblems()}_showDeviceProblems(e){this._filters={...this._filters,ieee:e,issue:"any"},this._tab="messages",this._reload()}_setFilter(e,t){this._filters={...this._filters,[e]:t},e==="text"?(clearTimeout(this._textDebounce),this._textDebounce=setTimeout(()=>this._reload(),300)):this._reload()}_togglePause(){this._paused=!this._paused,!this._paused&&this._pending.length&&(this._rows=[...this._pending,...this._rows].slice(0,ee),this._pending=[])}async _toggleCapture(e){await this.hass.callWS({type:"zha_viewer/set_capture",enabled:e.target.checked}),await this._loadStatus()}async _clear(){confirm("Delete all captured messages from memory?")&&(await this.hass.callWS({type:"zha_viewer/clear"}),this._rows=[],this._pending=[],this._selected=null,await this._loadStatus())}async _export(){let e=`/api/zha_viewer/export?filters=${encodeURIComponent(JSON.stringify(this._apiFilters()))}`,t=await this.hass.fetchWithAuth(e);if(!t.ok){this._error=`Export failed: HTTP ${t.status}`;return}let s=await t.blob(),i=/filename="([^"]+)"/.exec(t.headers.get("Content-Disposition")||"")?.[1]||"zha_viewer.jsonl",n=document.createElement("a");n.href=URL.createObjectURL(s),n.download=i,n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),1e4)}_deviceName(e,t){let s=e&&this._devices[e];return s?s.role==="Coordinator"?"Coordinator":s.name:e||(t==null?"\u2014":t>=65528?`Broadcast ${_(t)}`:`NWK ${_(t)}`)}_target(e){return e.dst_mode==="multicast"?`Group ${_(e.group_id)}`:e.dst_mode==="broadcast"&&!e.dst_ieee?e.dst_nwk!=null?`Broadcast ${_(e.dst_nwk)}`:"Broadcast":this._deviceName(e.dst_ieee,e.dst_nwk)}_cluster(e){return e.kind!=="rx"&&e.kind!=="tx"?"":e.cluster_name?`${e.cluster_name}`:_(e.cluster)}_command(e){switch(e.kind){case"rx":case"tx":return e.command_name?e.command_name.replace(/_/g," "):e.command_id!=null?`cmd 0x${e.command_id.toString(16).padStart(2,"0")}`:e.kind==="tx"?"(contents not recorded)":"";case"route_record":return`via ${(e.relays||[]).map(t=>this._nameForNwk(t)).join(" \u2192 ")||"direct"}`;case"join":return(e.status_name||"").replace(/_/g," ").toLowerCase();default:return te[e.kind]||e.kind}}_nameForNwk(e){let t=Object.entries(this._devices).find(([,s])=>s.nwk===e);return t?this._deviceName(t[0],e):`NWK ${_(e)}`}_sortedDevices(){return Object.entries(this._devices).filter(([,e])=>e.role!=="Coordinator").sort((e,t)=>e[1].name.localeCompare(t[1].name))}render(){let e=this._status;return l`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <div class="title">Zigbee Traffic</div>
      </div>
      <div class="content">
        ${this._error?l`<div class="error">${this._error}</div>`:d}
        ${this._renderStatus(e)} ${this._renderTabs(e)}
        ${this._tab==="problems"?this._renderProblems():l`${this._renderFilters()}
              <div class="main ${this._selected?"with-details":""}">
                ${this._renderTable()} ${this._selected?this._renderDetails(this._selected):d}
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
        ${e.status_detail?l`<span class="muted small">${e.status_detail}</span>`:d}
        <span class="stat"><b>${e.messages}</b> stored</span>
        <span class="stat ${e.failed?"bad":""}"><b>${e.failed}</b> failed</span>
        <span class="stat"><b>${ke(e.used_bytes)}</b> / ${ke(e.max_bytes)} MB</span>
        ${e.undecoded?l`<span class="stat muted clickable" title="Show them" @click=${()=>this._setFilter("undecoded",!0)}
              ><b>${e.undecoded}</b> not fully decoded</span
            >`:d}
        ${e.queue_dropped?l`<span class="stat bad"><b>${e.queue_dropped}</b> dropped</span>`:d}
        ${e.evicted?l`<span class="stat muted">${e.evicted} oldest removed</span>`:d}
        <span class="stat muted">EZSP v${e.ezsp_version??"?"}${e.outgoing_payloads_active?" \xB7 outgoing contents on":""}</span>
        <span class="spacer"></span>
        <button @click=${this._togglePause}>
          ${this._paused?`Resume${this._pending.length?` (${this._pending.length} new)`:""}`:"Pause"}
        </button>
        <button @click=${this._export} title="Download the messages that match the filters">Export</button>
        <button class="danger" @click=${this._clear}>Clear</button>
      </div>
    `}_renderTabs(e){let t=e?.issues?Object.values(e.issues).reduce((s,i)=>s+i,0):0;return l`
      <div class="tabs">
        <button class="tab ${this._tab==="messages"?"active":""}" @click=${()=>this._setTab("messages")}>
          Messages
        </button>
        <button class="tab ${this._tab==="problems"?"active":""}" @click=${()=>this._setTab("problems")}>
          Problems${t?l` <span class="count">${t}</span>`:d}
        </button>
      </div>
    `}_renderProblems(){let e=this._problems;if(!e)return l`<div class="card">Loading…</div>`;let t=this._status?.issues||{},s=e.filter(r=>this._devices[r.ieee]?.role!=="Coordinator").map(r=>({...r,problems:Object.keys(f).reduce((o,c)=>o+(r[c]||0),0),rate:r.sent?r.failed/r.sent:0})).sort((r,o)=>o.problems-r.problems||o.rate-r.rate||o.sent+o.received-(r.sent+r.received)),i=r=>r?`${Math.round(r*100)}%`:"",n=r=>{if(!r)return"\u2014";let o=Date.now()/1e3-r;return o<90?`${Math.round(o)} s ago`:o<5400?`${Math.round(o/60)} min ago`:`${(o/3600).toFixed(1)} h ago`};return l`
      <div class="card problems-intro">
        ${Object.entries(f).map(([r,o])=>l`<span class="issue-sum" title=${o.text}
            ><span class="badge issue-${r}">${o.label}</span> <b>${t[r]||0}</b></span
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
              ${Object.entries(f).filter(([r])=>r!=="delivery_failed").map(([r,o])=>l`<th class="num" title=${o.text}>${o.label}</th>`)}
              <th class="num" title="Average time from send confirmation to reply">Reply</th>
              <th>Last heard</th>
            </tr>
          </thead>
          <tbody>
            ${s.map(r=>l`<tr class=${r.problems?"has-problems":""} @click=${()=>this._showDeviceProblems(r.ieee)}>
                <td>${this._deviceName(r.ieee)}</td>
                <td class="num">${r.sent||""}</td>
                <td class="num">${r.received||""}</td>
                <td class="num ${r.failed?"bad":""}">${r.failed||""}</td>
                <td class="num ${r.rate>=.1?"bad":""}">${i(r.rate)}</td>
                ${Object.keys(f).filter(o=>o!=="delivery_failed").map(o=>l`<td class="num">${r[o]||""}</td>`)}
                <td class="num">${r.avg_latency_ms!=null?`${r.avg_latency_ms} ms`:""}</td>
                <td>${n(r.last_heard)}</td>
              </tr>`)}
          </tbody>
        </table>
        ${s.length?d:l`<div class="empty">No messages yet.</div>`}
      </div>
    `}_renderFilters(){let e=this._filters;return l`
      <div class="card filters">
        <select .value=${e.ieee} @change=${t=>this._setFilter("ieee",t.target.value)}>
          <option value="">All devices</option>
          ${this._sortedDevices().map(([t,s])=>l`<option value=${t} ?selected=${e.ieee===t}>${s.name}${s.area?` (${s.area})`:""}</option>`)}
        </select>
        <select .value=${e.direction} @change=${t=>this._setFilter("direction",t.target.value)}>
          <option value="">In + out</option>
          <option value="in">Received</option>
          <option value="out">Sent</option>
        </select>
        <select .value=${e.kind} @change=${t=>this._setFilter("kind",t.target.value)}>
          ${Object.entries(ze).map(([t,s])=>l`<option value=${t} ?selected=${e.kind===t}>${s}</option>`)}
        </select>
        <select .value=${e.issue} @change=${t=>this._setFilter("issue",t.target.value)}>
          <option value="" ?selected=${!e.issue}>Any delivery</option>
          <option value="any" ?selected=${e.issue==="any"}>Any problem</option>
          ${Object.entries(f).map(([t,s])=>l`<option value=${t} ?selected=${e.issue===t}>Problem: ${s.label}</option>`)}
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
        ${!this._rows.length&&!this._loading?l`<div class="empty">No messages${this._status?.messages?" match the filters":" captured yet"}.</div>`:d}
        ${this._hasOlder?l`<button class="older" ?disabled=${this._loading} @click=${this._loadOlder}>Load older</button>`:d}
      </div>
    `}_renderRow(e){let t=e.status==="failed",s=e.direction==="in"?"\u2190":e.direction==="out"?"\u2192":"\xB7";return l`
      <tr
        class="${t?"failed":""} ${this._selected?.id===e.id?"selected":""} kind-${e.kind}"
        @click=${()=>this._selected=this._selected?.id===e.id?null:e}
      >
        <td class="mono" title=${we(e.ts)}>${xe(e.ts)}</td>
        <td class="dir" title=${te[e.kind]||e.kind}>${s}</td>
        <td>${this._deviceName(e.src_ieee,e.src_nwk)}</td>
        <td>${this._target(e)}</td>
        <td>${this._cluster(e)}</td>
        <td>${this._command(e)}</td>
        <td class="data" title=${e.summary||""}>${this._decodeMark(e)}${e.summary||""}</td>
        <td class="num">${e.lqi??""}</td>
        <td class="num">${e.rssi??""}</td>
        <td>
          ${t?l`<span class="bad">${e.status_name||"failed"}</span>`:e.status==="ok"?"ok":""}
          ${se(e).filter(i=>i!=="delivery_failed").map(i=>l` <span class="badge issue-${i}" title=${f[i]?.text||i}>${f[i]?.label||i}</span>`)}
          ${e.pair_id&&e.latency_ms!=null?l`<span class="muted small"> ${e.latency_ms} ms</span>`:d}
        </td>
      </tr>
    `}_decodeMark(e){if(e.decode_status!=="partial"&&e.decode_status!=="raw")return d;let t=e.decoded?.issues?.join(`
`)||"";return l`<span class="mark" title=${`Not fully decoded:
${t}`}>?</span>`}_renderLinks(e){let t=se(e),s=e.direction==="out"?t.includes("ack_lost_likely")?"Heard meanwhile":"Reply":"Request";return!t.length&&!e.pair_id&&!e.first_id?d:l`
      ${t.length?l`<ul class="problems-list">
            ${t.map(i=>l`<li><span class="badge issue-${i}">${f[i]?.label||i}</span> ${f[i]?.text||""}</li>`)}
          </ul>`:d}
      <div class="links">
        ${e.pair_id?l`<a @click=${()=>this._select(e.pair_id)}>${s} #${e.pair_id}</a>${e.latency_ms!=null?l` <span class="muted">(${e.latency_ms} ms after the send was confirmed)</span>`:d}`:d}
        ${e.first_id?l`<a @click=${()=>this._select(e.first_id)}>Original #${e.first_id}</a>`:d}
      </div>
    `}_renderDecoded(e){let t=e.decoded;if(!t||!e.decode_status)return d;let s={full:"decoded",partial:"partly decoded",raw:"not decoded"}[e.decode_status],i=t.attributes||[],n=t.fields?Object.entries(t.fields):[],r=o=>o!=null&&typeof o=="object"?JSON.stringify(o):String(o);return l`
      <div class="section-label">
        Decoded${t.command?l` · <b>${t.command.replace(/_/g," ")}</b>`:d}
        <span class="chip small-chip ${e.decode_status==="full"?"ok":"warn"}">${s}</span>
      </div>
      ${i.length?l`<table class="kv attrs">
            ${i.map(o=>l`<tr>
                <th title=${o.id!=null?_(o.id):""}>
                  ${o.label||o.name||(o.id!=null?_(o.id):"all")}
                  ${o.label&&o.name?l`<div class="muted small">${o.name}</div>`:d}
                </th>
                <td>
                  ${"value"in o?l`<b>${o.scale_assumed?"~":""}${r(o.value)}${o.unit?` ${o.unit}`:""}</b>
                        ${o.raw!==o.value?l`<span class="muted"> (raw ${r(o.raw)})</span>`:d}`:"raw"in o?r(o.raw):d}
                  ${o.status&&o.status!=="SUCCESS"?l`<span class="bad">${o.status}</span>`:d}
                  ${o.min_interval!=null?l`every ${o.min_interval}–${o.max_interval} s`:d}
                  ${o.type?l`<span class="muted small"> ${o.type}</span>`:d}
                  ${o.record?l`<span class="muted small">${r(o.record)}</span>`:d}
                </td>
              </tr>`)}
          </table>`:d}
      ${n.length?l`<table class="kv">
            ${n.map(([o,c])=>l`<tr><th>${o}</th><td>${r(c)}</td></tr>`)}
          </table>`:d}
      ${i.some(o=>o.scale_assumed)?l`<div class="muted small">~ The device's multiplier/divisor isn't known yet, so 1 was assumed.</div>`:d}
      ${t.unparsed_hex?l`<div class="muted small">Not decoded: <span class="mono">${t.unparsed_hex}</span></div>`:d}
      ${t.issues?.length?l`<ul class="issues">
            ${t.issues.map(o=>l`<li>${o}</li>`)}
          </ul>`:d}
    `}_renderDetails(e){let t=[["Time",we(e.ts)+" \xB7 "+xe(e.ts)],["Type",te[e.kind]||e.kind],["From",`${this._deviceName(e.src_ieee,e.src_nwk)}  ${e.src_ieee||""} ${_(e.src_nwk)}`],["To",`${this._target(e)}  ${e.dst_ieee||""} ${_(e.dst_nwk)}`],["Delivery",e.dst_mode],["Profile / cluster",e.profile!=null?`${_(e.profile)} / ${_(e.cluster)} ${e.cluster_name||""}`:null],["Endpoints",e.src_ep!=null?`${e.src_ep} \u2192 ${e.dst_ep}`:null],["Frame",[e.frame_kind,e.zcl_direction?.replace("_"," ")].filter(Boolean).join(", ")],["Command",e.command_id!=null?`0x${e.command_id.toString(16).padStart(2,"0")} ${e.command_name||""}`:null],["Manufacturer",e.manufacturer!=null?_(e.manufacturer):null],["TSN / APS seq",[e.tsn,e.aps_seq].map(i=>i??"\u2013").join(" / ")],["LQI / RSSI",e.lqi!=null?`${e.lqi} / ${e.rssi} dBm`:null],["Status",e.status?`${e.status} ${e.status_name||""} ${e.status_code!=null?`(0x${e.status_code.toString(16)})`:""}`:null],["Relays",e.relays?e.relays.map(i=>this._nameForNwk(i)).join(" \u2192 ")||"direct":null],["EZSP type",e.ezsp_type],["Detail",e.detail?JSON.stringify(e.detail):null]].filter(([,i])=>i!=null&&i!==""),s=e.payload_hex?e.payload_hex.match(/.{1,2}/g).join(" "):null;return l`
      <div class="card details">
        <div class="details-head">
          <b>Message #${e.id}</b>
          <button @click=${()=>this._selected=null}>Close</button>
        </div>
        ${this._renderLinks(e)} ${this._renderDecoded(e)}
        <div class="section-label">Message</div>
        <table class="kv">
          ${t.map(([i,n])=>l`<tr><th>${i}</th><td>${n}</td></tr>`)}
        </table>
        ${s?l`<div class="payload-label">Payload (${e.payload_len} bytes)</div>
              <pre class="payload">${s}</pre>`:e.kind==="tx"?l`<div class="muted small">
                Contents of sent messages are not recorded. You can turn on "Record outgoing message contents" in the
                integration options (read the caution there first).
              </div>`:d}
      </div>
    `}static styles=F`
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
  `};customElements.define("zha-viewer-panel",ie);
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
