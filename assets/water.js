/* Side-to-side ripple on the home photo. Only the water (white area of the mask) moves.
   Falls back to the still photo without WebGL or with "reduce motion" turned on. */
(function(){
  var cv=document.getElementById('heroWater'),img=document.getElementById('heroBg');
  if(!cv||!img||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!gl)return;
  var mask=new Image(),left=2;
  function ready(){if(--left===0)start()}
  mask.onload=ready;mask.src=cv.getAttribute('data-mask');
  if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready);

  function start(){
    var W=img.naturalWidth,H=img.naturalHeight;
    cv.width=W;cv.height=H;gl.viewport(0,0,W,H);
    var vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0.,1.);}';
    var fs=[
      '#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
      'varying vec2 v;uniform sampler2D photo,water;uniform vec2 size;uniform float t;',
      'void main(){',
      '  vec2 q=v*size;',
      '  float m=texture2D(water,v).r;',
      '  float near=mix(.4,1.,smoothstep(.53,.92,v.y));',       /* smaller waves farther away */
      '  float dx=sin(t*2.2+q.y*.012)*14.+sin(q.y*.05+q.x*.011-t*3.1)*8.+sin(q.y*.023-q.x*.019+t*2.4)*5.;',
      '  float dy=sin(q.x*.028+q.y*.021+t*2.)*4.;',
      '  vec2 to=v+vec2(dx,dy)*near*m/size;',
      '  float ok=texture2D(water,to).r;',                      /* never pull stone into the water */
      '  vec3 c=texture2D(photo,mix(v,to,ok)).rgb;',
      '  float light=sin(q.x*.022-t*3.4+sin(q.y*.045)*2.)*sin(q.y*.055+t*1.1);',
      '  c+=max(light,0.)*.16*m*near;',
      '  gl_FragColor=vec4(c,1.);',
      '}'].join('\n');
    var pr=gl.createProgram();
    [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(function(s){
      var o=gl.createShader(s[0]);gl.shaderSource(o,s[1]);gl.compileShader(o);gl.attachShader(pr,o);
    });
    gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var p=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    [img,mask].forEach(function(src,i){
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
    });
    gl.uniform1i(gl.getUniformLocation(pr,'photo'),0);
    gl.uniform1i(gl.getUniformLocation(pr,'water'),1);
    gl.uniform2f(gl.getUniformLocation(pr,'size'),W,H);
    var time=gl.getUniformLocation(pr,'t');

    var onScreen=true,raf=0,last=0;
    function frame(now){
      raf=requestAnimationFrame(frame);
      if(now-last<30)return;                                   /* about 30 fps, easy on phones */
      last=now;
      gl.uniform1f(time,(now/1000)%1000);
      gl.drawArrays(gl.TRIANGLES,0,3);
      cv.classList.add('on');
    }
    function update(){
      cancelAnimationFrame(raf);raf=0;
      if(onScreen&&!document.hidden)raf=requestAnimationFrame(frame);
    }
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){onScreen=e[0].isIntersecting;update()}).observe(cv.parentNode);
    document.addEventListener('visibilitychange',update);
    cv.addEventListener('webglcontextlost',function(){cancelAnimationFrame(raf);cv.classList.remove('on')});
    update();
  }
})();
