const projectsDataUrl = new URL(
  "../data/projects-data.json",
  document.currentScript.src,
);

const ALL_CATEGORIES = [
  "Software Engineering",
  "Blockchain and Web3 Technologies",
  "Finance",
  "Artificial Intelligence and Machine Learning",
  "Operations Research",
  "Engineering",
  "Statistics",
];

function renderCategoryTags(categories) {
  return categories
    .map((category) => `<span class="category">${category}</span>`)
    .join("");
}

function renderSkillTags(skills, className) {
  return skills
    .map((skill) => `<span class="skill-tag ${className}">${skill}</span>`)
    .join("");
}

function renderProject(project, index) {
  return `
    <div
      class="project"
      data-project-index="${index}"
      tabindex="0"
      role="button"
      aria-haspopup="dialog"
      aria-label="View details for ${project.title}"
    >
      <div class="project-header-title">
        <h2>${project.title}</h2>
      </div>
      <div class="project-left-card">
        <div class="category-tags">
          ${renderCategoryTags(project.categories)}
        </div>
        <img src="${project.image}" alt="${project.alt}" />
        <span class="year">${project.year}</span>
      </div>
    </div>
  `;
}

function renderProjectDetails(project) {
  const managementBlock =
    project.management && project.managementLabel
      ? `<div class="skill-section">
          <strong>${project.managementLabel}</strong>
          <div class="skill-tags">
            ${renderSkillTags(project.management, "management-skill")}
          </div>
        </div>`
      : "";

  return `
    <section
      class="project-details"
      aria-labelledby="project-dialog-title"
    >
      <h2 class="project-dialog-title" id="project-dialog-title">
        ${project.title}
      </h2>
      <img
        class="project-dialog-image"
        src="${project.image}"
        alt="${project.alt}"
      />
      <div class="project-description">
        <h3 class="project-description-title">Synopsis</h3>
        <p class="project-description-text">${project.description}</p>
      </div>
      <div class="project-skills">
        <div class="skill-section">
          <strong>${project.techLabel}</strong>
          <div class="skill-tags">
            ${renderSkillTags(project.tech, "technical-skill")}
          </div>
        </div>
        ${managementBlock}
      </div>
    </section>
  `;
}

function renderCategoryFilter(selected) {
  const categoryOptions = ["All", ...ALL_CATEGORIES];
  const longestCategory = categoryOptions.reduce((longest, category) =>
    category.length > longest.length ? category : longest,
  );
  const options = categoryOptions
    .map((category) => {
      const isSelected = category === selected;
      return `
        <button
          class="category-option"
          type="button"
          role="option"
          aria-selected="${isSelected}"
          tabindex="-1"
          data-category="${category}"
        >${category}</button>
      `;
    })
    .join("");

  return `
    <div class="category-filter">
      <label id="category-select-label" for="category-select">Select Category:</label>
      <div class="category-control">
        <span class="category-select-sizer" aria-hidden="true">${longestCategory}</span>
        <button
          id="category-select"
          class="category-select"
          type="button"
          aria-labelledby="category-select-label category-select-value"
          aria-haspopup="listbox"
          aria-expanded="false"
          aria-controls="category-options"
        >
          <span id="category-select-value">${selected}</span>
        </button>
        <div
          id="category-options"
          class="category-options"
          role="listbox"
          aria-labelledby="category-select-label"
          hidden
        >
          ${options}
        </div>
      </div>
    </div>
  `;
}

function renderProjectsList(
  projects,
  selectedCategory,
  projectsPerRow,
) {
  const filtered =
    selectedCategory && selectedCategory !== "All"
      ? projects.filter((project) =>
          project.categories.includes(selectedCategory),
        )
      : projects;

  const rows = [];
  for (let start = 0; start < filtered.length; start += projectsPerRow) {
    const rowProjects = filtered.slice(start, start + projectsPerRow);
    const projectCards = rowProjects
      .map((project) => {
        const index = projects.indexOf(project);
        return renderProject(project, index);
      })
      .join("");

    rows.push(`<div class="project-row">${projectCards}</div>`);
  }
  return rows.join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const projectsContainer = document.getElementById("projects-container");
  if (!projectsContainer) return;

  fetch(projectsDataUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Could not load projects-data.json");
      }
      return response.json();
    })
    .then((projects) => {
      let selectedCategory = "All";
      let projectsPerRow = getProjectsPerRow();

      projectsContainer.innerHTML = `
        <projects-component>
          <div class="container" id="projects-page-content"></div>
          <dialog class="project-dialog" id="project-dialog" aria-label="Project details">
            <div class="project-dialog-close-row">
              <button
                class="project-dialog-close"
                type="button"
                aria-label="Close project details"
              >Close</button>
            </div>
            <div class="project-dialog-content"></div>
          </dialog>
        </projects-component>
      `;

      const pageContent = projectsContainer.querySelector(
        "#projects-page-content",
      );
      const dialog = projectsContainer.querySelector("#project-dialog");
      const dialogContent = dialog.querySelector(".project-dialog-content");
      const closeButton = dialog.querySelector(".project-dialog-close");
      let lastProjectIndex = null;
      let previousRootOverflow = null;

      closeButton.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
          dialog.close();
        }
      });
      dialog.addEventListener("close", () => {
        if (previousRootOverflow !== null) {
          document.documentElement.style.overflow = previousRootOverflow;
          previousRootOverflow = null;
        }
        if (lastProjectIndex !== null) {
          projectsContainer
            .querySelector(`[data-project-index="${lastProjectIndex}"]`)
            ?.focus();
          lastProjectIndex = null;
        }
      });

      document.addEventListener("click", (event) => {
        const filter = projectsContainer.querySelector(".category-filter");
        if (filter && !filter.contains(event.target)) {
          const trigger = filter.querySelector(".category-select");
          const options = filter.querySelector(".category-options");
          trigger.setAttribute("aria-expanded", "false");
          options.hidden = true;
        }
      });

      function openProject(projectIndex) {
        lastProjectIndex = projectIndex;
        dialogContent.innerHTML = renderProjectDetails(projects[projectIndex]);
        dialog.showModal();
        previousRootOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";
        closeButton.focus();
      }

      function draw() {
        pageContent.innerHTML = `
          ${renderCategoryFilter(selectedCategory)}
          <div class="projects-list">
            ${renderProjectsList(projects, selectedCategory, projectsPerRow)}
          </div>
        `;

        const trigger = document.getElementById("category-select");
        const options = document.getElementById("category-options");
        const optionButtons = [
          ...projectsContainer.querySelectorAll(".category-option"),
        ];
        const selectedOptionIndex = ["All", ...ALL_CATEGORIES].indexOf(
          selectedCategory,
        );

        function setMenuOpen(isOpen, focusIndex = selectedOptionIndex) {
          options.hidden = !isOpen;
          trigger.setAttribute("aria-expanded", String(isOpen));
          if (isOpen) {
            optionButtons[focusIndex]?.focus();
          }
        }

        trigger.addEventListener("click", () => {
          const isOpen = trigger.getAttribute("aria-expanded") === "true";
          setMenuOpen(!isOpen);
        });
        trigger.addEventListener("keydown", (event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setMenuOpen(true);
          }
        });

        optionButtons.forEach((option, index) => {
          option.addEventListener("click", () => {
            selectedCategory = option.dataset.category;
            draw();
            document.getElementById("category-select")?.focus();
          });
          option.addEventListener("keydown", (event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              const nextIndex =
                (index + step + optionButtons.length) % optionButtons.length;
              optionButtons[nextIndex].focus();
            } else if (event.key === "Home" || event.key === "End") {
              event.preventDefault();
              const nextIndex =
                event.key === "Home" ? 0 : optionButtons.length - 1;
              optionButtons[nextIndex].focus();
            } else if (event.key === "Escape") {
              event.preventDefault();
              setMenuOpen(false);
              trigger.focus();
            }
          });
        });

        projectsContainer.querySelectorAll(".project").forEach((project) => {
          function showDetails() {
            const projectIndex = Number(project.dataset.projectIndex);
            openProject(projectIndex);
          }

          project.addEventListener("click", showDetails);
          project.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              showDetails();
            }
          });
        });
      }

      draw();

      window.addEventListener("resize", () => {
        const nextProjectsPerRow = getProjectsPerRow();
        if (nextProjectsPerRow !== projectsPerRow) {
          projectsPerRow = nextProjectsPerRow;
          draw();
        }
      });
    })
    .catch((err) => console.error("Projects load failed:", err));
});

function getProjectsPerRow() {
  if (window.innerWidth <= 768) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}
