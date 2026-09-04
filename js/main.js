document.addEventListener('DOMContentLoaded', function () {
    app.init();
});

var app = {  
    tiempo: null,
    fechaHora: new Date(),
    clearCacheBtn: document.getElementById('clearCache'),
    actualizar: document.getElementById('actualizar'),
    principalDiv: document.getElementById('principalDiv'),

    URL_SERVER: 'https://salvacam.x10.mx/tiempo/backend/index.php?id=',
    URL_SERVER_CLEAR: 'https://salvacam.x10.mx/tiempo/backend/clear_cache.php?id=',
    //URL_SERVER: 'http://localhost:8000/backend/index.php?id=',
    //URL_SERVER: 'http://localhost:1212/index.php?id=',

    modal: document.getElementById('modal'),
    
    darkModeButton: document.getElementById('darkMode'),
    bodyDiv: document.getElementById('body'),
    
    configToggle: document.getElementById('configToggle'),    
    config: document.getElementById('config'),    

    init: function() {
      //debugger;

      if(localStorage.getItem("_tiempo")){
        app.tiempo = JSON.parse(localStorage.getItem("_tiempo"));
        app.drawTable();

        app.darkModeButton.addEventListener('change', app.changeDarkMode);
        app.configToggle.addEventListener('click', app.changeConfig);

        var darkModeBool = localStorage.getItem("_tiempo_dark");
        if (darkModeBool != null && darkModeBool == "true") {
          app.bodyDiv.classList.add('dark');
          app.darkModeButton.checked = true;
        }

        // JS devuelve la hora actual en milisegundos, en PHP lo devuelve en segundos
        // la hora la paso a String le quito los 3 últimos caracteres y lo paso a número
        let horaActual = app.fechaHora.getTime();
        horaActual = horaActual.toString();
        horaActual = horaActual.slice(0,-3);
        horaActual = Number(horaActual);
        //console.log(horaActual);
        
        //Two hours, 60 seg * 60 min * 2 hour
        if (horaActual > (app.tiempo.hora + 7200)) {
            app.realizarLlamada();            
        }
      } else {
        let horaActual = app.fechaHora.getTime();
        horaActual = horaActual.toString();
        horaActual = horaActual.slice(0,-3);
        horaActual = Number(horaActual);
        //console.log(horaActual);

        app.tiempo = {};
        app.tiempo.dia = [];
        app.tiempo.semana = [];
        app.tiempo.hora = horaActual;
        app.tiempo.id = "18087";
        app.tiempo.nombre = "Granada";

        app.realizarLlamada();
      }

      app.actualizar.addEventListener('click', app.realizarLlamada);    

      app.clearCacheBtn.addEventListener('click', app.clearCache);    

      /*
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .register('service-worker.js')
          .then(function() {
            //console.log('Service Worker Registered');
          });
      }
      */
  },

  changeConfig: function() {
    if (app.config.classList.contains('show')) {
      app.config.classList.remove('show');
    } else {
      app.config.classList.add('show');
    }

    if (app.bodyDiv.classList.contains('noscroll')) {
      app.bodyDiv.classList.remove('noscroll');
    } else {
      app.bodyDiv.classList.add('noscroll');
    }
  },

  changeDarkMode: function() {
    var darkModeBool = false;
    
    if (app.bodyDiv.classList.contains('dark')) {
      app.bodyDiv.classList.remove('dark');
      darkModeBool = false;
    } else {
      app.bodyDiv.classList.add('dark');
      darkModeBool = true;
    }

    localStorage.setItem("_tiempo_dark", darkModeBool);
  },

  realizarLlamada: function() {
    app.actualizar.removeEventListener('click', app.realizarLlamada);
    app.actualizar.classList.add('rotate');

    let horaActual = app.fechaHora.getTime();
    horaActual = horaActual.toString();
    horaActual = horaActual.slice(0,-3);
    horaActual = Number(horaActual);

    /*
    console.log(app.tiempo.hora);
    console.log(app.tiempo.hora + 1300);
    console.log(horaActual);
    console.log(localStorage.getItem("_tiempo") && (horaActual <= (app.tiempo.hora + 1300)));
    */
    //One hours, 60 seg * 60 min * 1 hour
    //if (localStorage.getItem("_tiempo") && (horaActual <= (app.tiempo.hora + 1300))) { 
    if (localStorage.getItem("_tiempo") && (horaActual <= (app.tiempo.hora + 3600))) { 
      setTimeout(() => {
        app.actualizar.addEventListener('click', app.realizarLlamada);
        app.actualizar.classList.remove('rotate');
      }, 500);
      return;
    }


    var xhr = new XMLHttpRequest();

    xhr.addEventListener("readystatechange", function () {
      if (this.readyState === 4) {
        //console.log(this.responseText);
        var data = JSON.parse(this.responseText);
        //console.log(data.datos);

        if (this.status === 429) {
          // Se superó el límite de peticiones
          app.obtenerDatosGuardados();
        } else if (this.status >= 200 && this.status < 300) {
          // Petición exitosa
          var xhr1 = new XMLHttpRequest();
          xhr1.addEventListener("readystatechange", function () {
            if (this.readyState === 4) {
              //console.log(this.responseText);
              var data = JSON.parse(this.responseText);
              //console.log(data[0].prediccion);
              app.tiempo.dia = data[0].prediccion.dia;

              var xhr2 = new XMLHttpRequest();
              xhr2.addEventListener("readystatechange", function () {
                if (this.readyState === 4) {
                  //debugger;
                  //console.log(this.responseText);
                  var data = JSON.parse(this.responseText);
                  //console.log(data.datos);

                  var xhr3 = new XMLHttpRequest();

                  xhr3.addEventListener("readystatechange", function () {
                    if (this.readyState === 4) {
                      //debugger;
                      //console.log(this.responseText);
                      var data = JSON.parse(this.responseText);
                      //console.log(data.datos);
                      //console.log(data[0].prediccion);
                      app.tiempo.semana = data[0].prediccion.dia;

                      let horaActual = app.fechaHora.getTime();
                      horaActual = horaActual.toString();
                      horaActual = horaActual.slice(0,-3);
                      horaActual = Number(horaActual);
                      app.tiempo.hora = horaActual;

                      localStorage.setItem("_tiempo", JSON.stringify(app.tiempo));
                      app.drawTable();
                    }
                  }); 

                  xhr3.open("GET", data.datos);
                  xhr3.setRequestHeader("cache-control", "no-cache");
                  xhr3.send();
                }
              });    
              xhr2.open("GET", "https://opendata.aemet.es/opendata/api/prediccion/especifica/municipio/diaria/18087/?api_key=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzYWx2YWNhbXNAZ21haWwuY29tIiwianRpIjoiYTU2ZjkzZWYtZmQyMS00YTY2LWIzYTctNDM1MzU0OGExZGM4IiwiaXNzIjoiQUVNRVQiLCJpYXQiOjE1Mzk5NTI1MzEsInVzZXJJZCI6ImE1NmY5M2VmLWZkMjEtNGE2Ni1iM2E3LTQzNTM1NDhhMWRjOCIsInJvbGUiOiIifQ.ZU_KjGW9u4hR3gWJdKWYxnPm4mOimVjjYHnCvVA_CC4");
              xhr2.setRequestHeader("cache-control", "no-cache");
              xhr2.send();
            }
          });    
          //console.log(data.datos);
          xhr1.open("GET", data.datos);
          xhr1.setRequestHeader("cache-control", "no-cache");
          xhr1.send();
        } else {
          // Otros errores (404, 500, etc.)
          console.error("Error en la petición:", this.status);
          app.obtenerDatosGuardados();
        }
        
      }
    });    
    //xhr.open("GET", "https://opendata.aemet.es/opendata/api/prediccion/especifica/municipio/horaria/18087/?api_key=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzYWx2YWNhbXNAZ21haWwuY29tIiwianRpIjoiMzU4MjY0MDMtNTY2Yy00NjM1LTkyYWItMmQxMmEwOGYwNzM4IiwiaXNzIjoiQUVNRVQiLCJpYXQiOjE3NDk5MzQ4MzksInVzZXJJZCI6IjM1ODI2NDAzLTU2NmMtNDYzNS05MmFiLTJkMTJhMDhmMDczOCIsInJvbGUiOiIifQ.eH967Sv-xllOkWG0HZlYb3tuvu_DjxAAzoWLt4ZSlmM");
    xhr.open("GET", "https://opendata.aemet.es/opendata/api/prediccion/especifica/municipio/horaria/18087/?api_key=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzYWx2YWNhbXNAZ21haWwuY29tIiwianRpIjoiYTU2ZjkzZWYtZmQyMS00YTY2LWIzYTctNDM1MzU0OGExZGM4IiwiaXNzIjoiQUVNRVQiLCJpYXQiOjE1Mzk5NTI1MzEsInVzZXJJZCI6ImE1NmY5M2VmLWZkMjEtNGE2Ni1iM2E3LTQzNTM1NDhhMWRjOCIsInJvbGUiOiIifQ.ZU_KjGW9u4hR3gWJdKWYxnPm4mOimVjjYHnCvVA_CC4");
    xhr.setRequestHeader("cache-control", "no-cache");
    xhr.send();

    /*
    let request = new Request(app.URL_SERVER+'18087');

    fetch(request).then((results) => {
      if (results.status === 200){
        results
          .json()
          .then(( str ) => {
            if(!str.error) {
              localStorage.setItem("_tiempo", JSON.stringify(str));
              app.tiempo = str;
              app.drawTable();
            } else {
              app.obtenerDatosGuardados();
            }
          })
          .catch(function() {
            //console.log('error al formatear los datos');
            app.obtenerDatosGuardados();
          });
      } else {      
        //console.log('error al obtener los datos');
        app.obtenerDatosGuardados();        
      }
    })
    .catch(function() {
      //console.log('error al obtener los datos');
      app.obtenerDatosGuardados();      
    });
    */
  },

  obtenerDatosGuardados: function() {
    app.actualizar.classList.remove('rotate');
    //app.encenderBoton();
    app.modal.classList.remove('hide');    
    document.getElementById('closeModal').addEventListener('click', () => {
        app.modal.classList.add('hide');
        document.getElementById('closeModal').removeEventListener('click', ()=> {});
    });
    if(localStorage.getItem("_tiempo")){
        app.tiempo = JSON.parse(localStorage.getItem("_tiempo"));
        app.drawTable();
    }
  },

  drawTable: function() {  
    app.actualizar.addEventListener('click', app.realizarLlamada);
    app.actualizar.classList.remove('rotate');
    if (app.tiempo.dia != undefined && app.tiempo.dia.length > 0) {      
      let noteItem = app.drawData();
      app.principalDiv.innerHTML = noteItem;
    } else {
      // TODO aviso
      //alert('No carga');
    }
  },

  drawData: function(estado, element) {
    let exit = "";

    if (app.tiempo.semana !== undefined) {
      app.tiempo.semana.forEach(function(element) {
        if (app.compareDate(element.fecha)){ 

          if (element.estadoCielo.length === 7) {
            element.estadoCielo = element.estadoCielo.slice(3,7); 
            element.probPrecipitacion = element.probPrecipitacion.slice(3,7); 
          }
          if (element.estadoCielo.length === 3) {
            element.estadoCielo = element.estadoCielo.slice(1,3); 
            element.probPrecipitacion = element.probPrecipitacion.slice(1,3); 
          }
          exit += app.formatDate(element.fecha);

          exit += `<div class='card-container'>`;
          let primerDato = true;
          element.estadoCielo.forEach(function(estado, index) {

            // Se muestran los datos si el día en el que se recorre no es hoy
            // o si es hoy pero la hora aún no ha pasado
            if (app.fechaHora.getDate() !== parseInt(element.fecha.substring(8,10)) || //Día distinto
              (estado.periodo === undefined || 
              (estado.periodo !== undefined && parseInt(estado.periodo.substring(3,5)) >= app.fechaHora.getHours()))) {
              if (!primerDato) {
                exit += `<div class="card-separator"></div>`;
              } else {
                primerDato = false;
              }
              exit += `<div class='card'>
                        <div class='card-row'>
                          <div class='temp'>${element.temperatura.maxima}/${element.temperatura.minima}º</div>
                          <div class='rain'>${element.probPrecipitacion[index].value}%</div>
                        </div>
                        <div class='icon'><img alt="${estado.descripcion}" 
                          src="./img/weather/${estado.value}_g.png"
                          title="${estado.descripcion}"></div>
                        <div class='time'>${app.formatTime(estado)}</div>
                      </div>`;
            }
          });
          exit += `</div>`;

          let elementDay = app.myFindWhere(app.tiempo.dia, {fecha:element.fecha});
          if (elementDay !== undefined) {
            if (app.compareDate(elementDay.fecha)) {

              exit += `<div class='amanecer'>
                        <span class='orto'>Amanecer: ${elementDay.orto}</span> 
                        <span class='ocaso'>Puesta: ${elementDay.ocaso}</span></div>
                      <div class='separator titleDate'>Por horas</div>
                      <div class='horas'>`;

              exit += `<div class='card-container'>`;
              primerDato = true;
              elementDay.estadoCielo.forEach(function(estadoDay, index) {
                // Se muestran los datos si el día en el que se recorre no es hoy
                // o si es hoy pero la hora aún no ha pasado
                if (app.fechaHora.getDate() !== parseInt(elementDay.fecha.substring(8,10)) || //Día distinto
                  (app.fechaHora.getDate() === parseInt(elementDay.fecha.substring(8,10)) &&
                     app.fechaHora.getHours() <= parseInt(estadoDay.periodo))) {
                  if (!primerDato) {
                    exit += `<div class="card-separator"></div>`;
                  } else {
                    primerDato = false;
                  }
                  exit += `<div class='card'>
                            <div class='card-row'>
                              <div class='temp'>${elementDay.temperatura[index] == null || elementDay.temperatura[index].value == null ? "" : elementDay.temperatura[index].value}º</div>
                              ${app.formatRain(elementDay.precipitacion[index].value)}
                            </div>
                            <div class='icon'><img alt="${estadoDay.descripcion}" 
                              src="./img/weather/${estadoDay.value}_g.png"
                              title="${estadoDay.descripcion}"></div>
                            <div class='time'>${estadoDay.periodo}:00</div>
                          </div>`;
                }
              });

              exit += `</div>
                      </div>`;
            }
          }
        }
      });
    }

    return exit;
  },

  formatRain: function(rain){
    if (rain !== "Ip") {
        return `<div class='rain'>${rain}<span class="min">mm</span></div>`;
    }
    return `<div class='rain'>${rain}</div>`;
  },

  formatTime: function(estado) {
    if(estado.periodo === undefined) {
      return "00-24 h";
    } else if (estado.periodo.length <=2) {
      return estado.periodo;
    }
      return estado.periodo + " h";
  },

  formatDate: function(str) {
    //str = "2018-10-22"
    let diaSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return `<div class='titleDate'>${diaSemana[new Date(parseInt(str.substring(0, 4)),parseInt(str.substring(5, 7)) - 1,parseInt(str.substring(8, 10))).getDay()]} ${str.substring(8,10)}-${str.substring(5,7)}-${str.substring(0,4)}</div>`;
  },

  compareDate: function(str) {
    let d = new Date(
      parseInt(str.substring(0,4)), 
      (parseInt(str.substring(5,7)) - 1), 
      parseInt(str.substring(8,10)),
      23,
      59,
      59
    );
    return d >= app.fechaHora;
  },

  //https://stackoverflow.com/questions/37301790/es6-equivalent-of-underscore-findwhere
  myFindWhere: function(array, criteria) {
    return array.find(item => Object.keys(criteria).every(key => item[key] === criteria[key]))
  },

  clearCache: function () {  
    let request = new Request(app.URL_SERVER_CLEAR+'18087');

    fetch(request).then((results) => {
      if (results.status === 200) {
        alert("Limpiada la cache");
      } else {      
        alert("Error al limpiar la cache");
      }
    })
    .catch(function() {    
      alert("Error al limpiar la cache");
    });
  }

};
