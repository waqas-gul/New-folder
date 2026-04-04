from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.material import Material, ProjectMaterial
from app.schemas.material import MaterialCreate, MaterialOut, MaterialUpdate, ProjectMaterialCreate, ProjectMaterialOut

router = APIRouter()


@router.get("/", response_model=list[MaterialOut])
def list_materials(db: Session = Depends(get_db)):
    return db.query(Material).order_by(Material.created_at.desc()).all()


@router.post("/", response_model=MaterialOut)
def create_material(data: MaterialCreate, db: Session = Depends(get_db)):
    material = Material(**data.model_dump())
    db.add(material)
    db.commit()
    db.refresh(material)
    return material


@router.get("/{material_id}", response_model=MaterialOut)
def get_material(material_id: int, db: Session = Depends(get_db)):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    return material


@router.put("/{material_id}", response_model=MaterialOut)
def update_material(material_id: int, data: MaterialUpdate, db: Session = Depends(get_db)):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")

    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(material, k, v)

    db.commit()
    db.refresh(material)
    return material


@router.delete("/{material_id}")
def delete_material(material_id: int, db: Session = Depends(get_db)):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    db.delete(material)
    db.commit()
    return {"message": "Material deleted"}


# Project Materials endpoints
@router.get("/project/{project_id}/materials", response_model=list[ProjectMaterialOut])
def get_project_materials(project_id: int, db: Session = Depends(get_db)):
    return db.query(ProjectMaterial).filter(ProjectMaterial.project_id == project_id).all()


@router.post("/project/{project_id}/materials", response_model=ProjectMaterialOut)
def add_material_to_project(project_id: int, data: ProjectMaterialCreate, db: Session = Depends(get_db)):
    # Check if material exists
    material = db.query(Material).filter(Material.id == data.material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")

    project_material = ProjectMaterial(
        project_id=project_id,
        material_id=data.material_id,
        quantity=data.quantity
    )
    db.add(project_material)
    db.commit()
    db.refresh(project_material)
    return project_material


@router.delete("/project/{project_id}/materials/{material_id}")
def remove_material_from_project(project_id: int, material_id: int, db: Session = Depends(get_db)):
    project_material = db.query(ProjectMaterial).filter(
        ProjectMaterial.project_id == project_id,
        ProjectMaterial.material_id == material_id
    ).first()
    if not project_material:
        raise HTTPException(status_code=404, detail="Project material not found")
    db.delete(project_material)
    db.commit()
    return {"message": "Material removed from project"}


@router.put("/project/{project_id}/materials/{material_id}", response_model=ProjectMaterialOut)
def update_project_material(project_id: int, material_id: int, data: ProjectMaterialCreate, db: Session = Depends(get_db)):
    project_material = db.query(ProjectMaterial).filter(
        ProjectMaterial.project_id == project_id,
        ProjectMaterial.material_id == material_id
    ).first()
    if not project_material:
        raise HTTPException(status_code=404, detail="Project material not found")

    project_material.quantity = data.quantity
    db.commit()
    db.refresh(project_material)
    return project_material
