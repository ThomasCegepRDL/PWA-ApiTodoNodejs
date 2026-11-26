import { TodoRepository } from '../repositories/todo.repository';
import { Todo, CreateTodoRequest, UpdateTodoRequest } from '../types/todo.types';
import { v4 as uuidv4 } from 'uuid';

const todoRepository = new TodoRepository();

export class TodoService {

  async getAllTodos(): Promise<Todo[]> {
    return await todoRepository.findAll();
  }

  async getTodoById(id: string): Promise<Todo | null> {
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid todo ID');
    }
    return await todoRepository.findById(id);
  }

  async createTodo(data: CreateTodoRequest): Promise<Todo> {

    // Dans le service, on crée un bel objet tout propre à partir des données reçues.
    // On génère un ID unique pour le todo.
    const id = uuidv4();
    const now = new Date();
    // quand on crée un todo, qu'est-ce qui est requis ?
    // qu'est-ce qui est optionnel (qu'on peut définir par défaut) ?
    
    // const todo = {
    //   id,
    //   text: ,
    //   isCompleted: , 
    //   createdAt: , // Date de création
    //   updatedAt // meme date que celle de creation pour la mise à jour.
    // };
    // On appel le repo pour créer le todo.
    // Ensuite, on retourne le todo créé au contrôleur.
    return await todoRepository.create({
      id,
      text: data.text,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  async updateTodo(id: string, data: UpdateTodoRequest) :Promise<Todo | null> {
    // Valider l'ID
    const todoToUpdate = await this.getTodoById(id);
    if (!todoToUpdate) {
      return null;
    }

    todoToUpdate.updatedAt = new Date();
    todoToUpdate.text = data.text;
    todoToUpdate.isCompleted = data.isCompleted;
    // Appeler le repo pour sauvegarder les changements
    await todoRepository.update(id, todoToUpdate);
    return todoToUpdate;
  }

  async deleteTodo(id: string) {
    const todoToUpdate = await this.getTodoById(id);
    if (!todoToUpdate) {
      return null;
    }
    await todoRepository.delete(id);
    return todoToUpdate;
  }


  // Les autres actions du service (update, delete, etc.) peuvent être ajoutées ici
  
}

