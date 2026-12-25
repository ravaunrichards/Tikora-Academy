/* Compact Academy main navigation. No internal sidebar is rendered. */
(function (global) {
  'use strict';
  var iconMap={index:'institution',courses:'book',classrooms:'classroom',tiktok:'resources',map:'map',lifetools:'resources',lab3d:'resources',about:'institution',contact:'messages',account:'profile'};
  function icon(name){var n=document.createElement('span');n.setAttribute('data-ta-icon',name);n.setAttribute('aria-hidden','true');return n;}
  function group(nav,label,iconName,className,items){
    var g=document.createElement('div');g.className='ta-nav-group '+className;
    var trigger=document.createElement('button');trigger.type='button';trigger.className='ta-nav-trigger';trigger.setAttribute('aria-expanded','false');
    var labelWrap=document.createElement('span');labelWrap.className='ta-nav-trigger-label';labelWrap.appendChild(icon(iconName));
    var labelText=document.createElement('span');labelText.textContent=label;labelWrap.appendChild(labelText);
    var caret=document.createElement('span');caret.className='ta-nav-chevron';caret.setAttribute('aria-hidden','true');caret.textContent='⌄';
    trigger.append(labelWrap,caret);
    var menu=document.createElement('div');menu.className='ta-nav-menu';menu.setAttribute('aria-label',label);
    items.filter(Boolean).forEach(function(x){menu.appendChild(x);});
    trigger.addEventListener('click',function(){
      var open=!g.classList.contains('is-open');
      nav.querySelectorAll('.ta-nav-group.is-open').forEach(function(other){other.classList.remove('is-open');var t=other.querySelector('.ta-nav-trigger');if(t)t.setAttribute('aria-expanded','false');});
      g.classList.toggle('is-open',open);trigger.setAttribute('aria-expanded',String(open));
    });
    g.append(trigger,menu);return g;
  }
  function linkIcon(node){
    if(!node||node.querySelector('[data-ta-icon]'))return;
    var page=node.getAttribute('data-page')||'';
    var ico=icon(iconMap[page]||'settings');node.insertBefore(ico,node.firstChild);node.classList.add('ta-nav-item');
  }
  function accountItems(){
    return [
      ['panel-profile','Profile','profile'],['panel-chat','Messages','messages'],
      ['panel-enrolled','Enrolled Courses','book'],['panel-progress','Learning Progress','progress'],
      ['panel-certificates','Certificates','certificate'],['panel-career','Career Studio','career'],
      ['panel-wishlist','Saved Courses','wishlist'],['panel-settings','Account Settings','settings']
    ].map(function(x){
      var b=document.createElement('button');b.type='button';b.className='ta-nav-item ta-account-menu-item';b.appendChild(icon(x[2]));
      var s=document.createElement('span');s.textContent=x[1];b.appendChild(s);
      b.addEventListener('click',function(){
        if(typeof global.navigate==='function')global.navigate('account');
        if(typeof global.switchAccountTab==='function')global.switchAccountTab(x[0],b);
        var g=b.closest('.ta-nav-group');if(g){g.classList.remove('is-open');g.querySelector('.ta-nav-trigger').setAttribute('aria-expanded','false');}
      });return b;
    });
  }
  function build(){
    var nav=document.querySelector('.navbar nav');if(!nav||nav.dataset.taGrouped==='true')return;
    function take(s){var n=nav.querySelector(s);if(n){n.remove();linkIcon(n);}return n;}
    var home=take('[data-page="index"]'),about=take('[data-page="about"]'),contact=take('[data-page="contact"]'),map=take('[data-page="map"]');
    var courses=take('[data-page="courses"]'),classes=take('[data-page="classrooms"]'),resources=take('[data-page="tiktok"]');
    var lifeTools=take('.nav-link[data-page="lifetools"]'),lab3d=take('.nav-link[data-page="lab3d"]');
    var account=take('.nav-link-account'),settings=take('.ta-settings-entry'),signin=take('.nav-btn-signin'),signout=take('.nav-btn-signout');
    nav.replaceChildren();
    nav.appendChild(group(nav,'Explore','institution','ta-nav-group-explore',[home,about,contact,map]));
    nav.appendChild(group(nav,'Learning','book','ta-nav-group-learning',[courses,classes]));
    nav.appendChild(group(nav,'Resources','resources','ta-nav-group-resources',[resources]));
    nav.appendChild(group(nav,'Tools & Studio','resources','ta-nav-group-tools-studio',[lifeTools,lab3d]));
    var accountGroup=group(nav,'My Account','profile','ta-nav-group-account',[account].concat(accountItems()));
    accountGroup.style.display='none';nav.appendChild(accountGroup);
    if(settings)nav.appendChild(settings);if(signin)nav.appendChild(signin);if(signout)nav.appendChild(signout);
    nav.dataset.taGrouped='true';
    nav.querySelectorAll('.ta-nav-item').forEach(function(item){item.addEventListener('click',function(){var g=item.closest('.ta-nav-group');if(g){g.classList.remove('is-open');g.querySelector('.ta-nav-trigger').setAttribute('aria-expanded','false');}});});
    document.addEventListener('click',function(e){if(nav.contains(e.target))return;nav.querySelectorAll('.ta-nav-group.is-open').forEach(function(g){g.classList.remove('is-open');g.querySelector('.ta-nav-trigger').setAttribute('aria-expanded','false');});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')nav.querySelectorAll('.ta-nav-group.is-open').forEach(function(g){g.classList.remove('is-open');g.querySelector('.ta-nav-trigger').setAttribute('aria-expanded','false');});});
    if(global.TikoraAcademyIcons)global.TikoraAcademyIcons.enhance(nav);
    if(typeof global.updateAuthUI==='function')global.updateAuthUI();
  }
  function ready(){setTimeout(function(){build();if(global.TikoraAcademyIcons)global.TikoraAcademyIcons.enhance(document);},0);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})(window);
