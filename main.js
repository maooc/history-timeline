import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a0a2e);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 30, 80);

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('canvas'), antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 0.8);
pointLight.position.set(50, 50, 50);
scene.add(pointLight);

const timelineGroup = new THREE.Group();
scene.add(timelineGroup);

// 时间轴事件数据
const events = [
    { year: 2019, month: 1, title: '项目启动', desc: '公司成立，项目正式启动', color: 0xff6b6b },
    { year: 2019, month: 6, title: '产品发布', desc: '首款产品正式上线', color: 0x4ecdc4 },
    { year: 2020, month: 3, title: '融资成功', desc: '完成A轮融资500万', color: 0x45b7d1 },
    { year: 2020, month: 9, title: '用户破万', desc: '注册用户突破10000', color: 0x96ceb4 },
    { year: 2021, month: 1, title: '国际化', desc: '产品进入海外市场', color: 0xfeca57 },
    { year: 2021, month: 6, title: '版本升级', desc: '发布2.0重大版本', color: 0xff9ff3 },
    { year: 2022, month: 2, title: '团队扩张', desc: '员工人数达到100人', color: 0x54a0ff },
    { year: 2022, month: 8, title: '生态建设', desc: '开放平台正式上线', color: 0x5f27cd },
    { year: 2023, month: 1, title: '上市准备', desc: '启动IPO准备工作', color: 0x00d2d3 },
    { year: 2023, month: 6, title: '里程碑', desc: '累计用户突破100万', color: 0xff9f43 }
];

const eventMeshes = [];

function createTimeline() {
    timelineGroup.clear();
    eventMeshes.length = 0;
    
    // 创建主时间轴
    const axisGeo = new THREE.CylinderGeometry(0.5, 0.5, 150, 16);
    const axisMat = new THREE.MeshPhongMaterial({ color: 0x666666 });
    const axis = new THREE.Mesh(axisGeo, axisMat);
    axis.rotation.z = Math.PI / 2;
    timelineGroup.add(axis);
    
    // 创建事件节点
    events.forEach((event, index) => {
        const x = (index - events.length / 2) * 15;
        const y = index % 2 === 0 ? 8 : -8;
        
        // 节点球体
        const sphereGeo = new THREE.SphereGeometry(3, 32, 32);
        const sphereMat = new THREE.MeshPhongMaterial({ 
            color: event.color,
            emissive: event.color,
            emissiveIntensity: 0.3
        });
        const sphere = new THREE.Mesh(sphereGeo, sphereMat);
        sphere.position.set(x, y, 0);
        sphere.userData = event;
        timelineGroup.add(sphere);
        eventMeshes.push(sphere);
        
        // 连接线
        const linePoints = [
            new THREE.Vector3(x, y > 0 ? y - 3 : y + 3, 0),
            new THREE.Vector3(x, 0, 0)
        ];
        const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
        const lineMat = new THREE.LineBasicMaterial({ color: event.color, opacity: 0.6, transparent: true });
        const line = new THREE.Line(lineGeo, lineMat);
        timelineGroup.add(line);
        
        // 年份标签
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 128;
        canvas.height = 64;
        context.fillStyle = 'white';
        context.font = 'bold 20px Arial';
        context.textAlign = 'center';
        context.fillText(`${event.year}.${event.month}`, 64, 40);
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMat = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.position.set(x, y > 0 ? y + 5 : y - 5, 0);
        sprite.scale.set(8, 4, 1);
        timelineGroup.add(sprite);
    });
}

createTimeline();

// 鼠标交互
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const tooltip = document.getElementById('tooltip');

window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(eventMeshes);

    if (intersects.length > 0) {
        const evt = intersects[0].object.userData;
        tooltip.style.display = 'block';
        tooltip.style.left = event.clientX + 10 + 'px';
        tooltip.style.top = event.clientY + 10 + 'px';
        tooltip.innerHTML = `
            <strong>${evt.year}年${evt.month}月</strong><br>
            <strong>${evt.title}</strong><br>
            ${evt.desc}
        `;
        document.body.style.cursor = 'pointer';
    } else {
        tooltip.style.display = 'none';
        document.body.style.cursor = 'default';
    }
});

let currentIndex = 0;

function focusEvent(index) {
    if (index >= 0 && index < events.length) {
        currentIndex = index;
        const target = eventMeshes[index].position;
        
        // 平滑移动相机
        const startPos = camera.position.clone();
        const endPos = new THREE.Vector3(target.x, target.y + 10, 40);
        
        let progress = 0;
        function animateCamera() {
            progress += 0.02;
            if (progress <= 1) {
                camera.position.lerpVectors(startPos, endPos, progress);
                camera.lookAt(target);
                requestAnimationFrame(animateCamera);
            }
        }
        animateCamera();
        
        // 更新事件信息
        const info = document.getElementById('eventInfo');
        info.style.display = 'block';
        info.innerHTML = `
            <h3>${events[index].title}</h3>
            <p><strong>时间:</strong> ${events[index].year}年${events[index].month}月</p>
            <p>${events[index].desc}</p>
        `;
    }
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

document.getElementById('prevBtn').addEventListener('click', () => {
    focusEvent(currentIndex - 1);
});

document.getElementById('nextBtn').addEventListener('click', () => {
    focusEvent(currentIndex + 1);
});

window.addEventListener('click', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(eventMeshes);
    
    if (intersects.length > 0) {
        const index = eventMeshes.indexOf(intersects[0].object);
        focusEvent(index);
    }
});
